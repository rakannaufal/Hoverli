import { buildSync } from 'esbuild'
import { readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { Script } from 'node:vm'

// Isolated demos and downloaded file: documents cannot resolve bare module imports.
// Compile just the APIs used in the lessons. Include notices for every bundled dependency.
const entries = {
  pixi: ['@pixi/math', 'Matrix,Point,Polygon,Rectangle,Transform'],
  babylon: ['@babylonjs/core', 'Vector3,Matrix,Quaternion', '@babylonjs/core/Maths/math.vector.js'],
  curtains: ['curtainsjs', 'Curtains,Plane'],
  particles: [
    '@tsparticles/engine',
    'tsParticles',
    undefined,
    'export {loadBasic} from "@tsparticles/basic"',
  ],
  barba: ['@barba/core', 'default as barba'],
  spring: ['@react-spring/web', 'SpringValue'],
  theatre: ['@theatre/core', 'getProject,onChange,types'],
  three: [
    'three',
    'BufferGeometry,Vector3,Matrix4,Color,PerspectiveCamera,BoxGeometry,ConeGeometry,CylinderGeometry,TorusGeometry,TorusKnotGeometry,TetrahedronGeometry,OctahedronGeometry,IcosahedronGeometry,DodecahedronGeometry,SphereGeometry,PlaneGeometry,LatheGeometry,Vector2',
  ],
  ogl: ['ogl', 'Renderer,Program,Mesh,Camera,Plane,Transform,Box,Torus,Sphere,Cylinder,Vec3'],
}
const cache = new Map()
export function lessonRuntime(key) {
  if (!Object.hasOwn(entries, key)) return
  if (cache.has(key)) return cache.get(key)
  const [name, api, entry = name, extra = ''] = entries[key]
  const { outputFiles, metafile } = buildSync({
    stdin: {
      contents: 'export {' + api + '} from ' + JSON.stringify(entry) + ';' + extra,
      resolveDir: process.cwd(),
    },
    define: { 'process.env.NODE_ENV': '"production"' },
    bundle: true,
    write: false,
    minify: true,
    format: 'iife',
    globalName: 'Studio',
    metafile: true,
    legalComments: 'inline',
  })
  const code = outputFiles[0].text
  new Script(code)
  const packages = new Set(
    Object.keys(metafile.inputs)
      .filter((x) => x.startsWith('node_modules/'))
      .map((file) => file.match(/^node_modules\/((?:@[^/]+\/)?[^/]+)/)[1]),
  )
  const notices = []
  let version, license
  for (const pkg of packages) {
    const path = 'node_modules/' + pkg + '/'
    const info = JSON.parse(readFileSync(path + 'package.json', 'utf8'))
    if (!['MIT', 'Apache-2.0', 'Unlicense'].includes(info.license))
      throw Error('Review dependency ' + pkg)
    if (pkg === name) {
      version = info.version
      license = info.license
    }
    const terms =
      pkg === 'ogl'
        ? readFileSync(path + 'README.md', 'utf8').split('## Unlicense')[1]
        : pkg === '@babylonjs/core'
          ? readFileSync(path + 'license.md', 'utf8') + '\n' + readFileSync(path + 'NOTICE.md', 'utf8')
          : readFileSync(path + (pkg === 'curtainsjs' ? 'LICENSE.txt' : 'LICENSE'), 'utf8')
    if (!terms?.trim()) throw Error('Missing license ' + pkg)
    notices.push(pkg + ' ' + info.version + ' · ' + info.license + '\n' + terms)
  }
  if (!version) throw Error('Missing version for ' + name)
  const result = {
    name,
    license,
    version,
    notices: notices.join('\n'),
    bytes: Buffer.from(code),
    size: gzipSync(code, { level: 9 }).length,
  }
  cache.set(key, result)
  return result
}
