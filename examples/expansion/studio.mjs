import { stage } from './motion.mjs'
import { editor } from './fields.mjs'
import { studioPreview } from './studio-preview.mjs'
export function studio(r) {
  const { g, n, name, t } = r
  if (g === 4 || g === 9) {
    const body = (
      g === 4
        ? [
            'ctx.strokeStyle=blue;ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(46,205);ctx.bezierCurveTo(x,18,276,50,417,156);ctx.stroke();line(46,205,x,18);dot(x,18,8,light)',
            'line(46,196,x,64);line(x,64,429,161);dot(x,64,12,light)',
            'row(25,i=>dot(48+i*16,118+(1-p)*24*cos(i)+54*sin(i*.21),6))',
            'dot(182,128,91);dot(x,128,88)',
            'dot(182,128,91);ctx.globalCompositeOperation="destination-out";dot(x,128,88)',
            'dot(182,128,91);ctx.globalCompositeOperation="source-in";dot(x,128,88,light)',
            'dot(182,128,91);ctx.globalCompositeOperation="xor";dot(x,128,88)',
            'ring(240,128,45,4);ring(240,128,49+p*61,3,light)',
            'ring(240,128,64,5+70*p)',
            'line(49,173,180,87);line(285,138,411,78);line(180,87,180+105*p,87+51*p,5,light)',
          ]
        : [
            'line(48,Y,432,Y);polygon(x,Y,22,4,0,light)',
            'row(4,i=>{line(48,43+i*56,432,43+i*56);polygon(71+52*i+105*p,43+i*56,12,4,0,light)})',
            'row(80,i=>dot(40+i*5,207-164*pow(i/80,1+4*p),3))',
            'row(21,i=>line(40+i*20,128,40+i*20,i%5?141:165));line(x,52,x,206,4,light)',
            'line(48,Y,432,Y);rect(85,106,78+238*p,44,light)',
            'row(70,i=>dot(37+i*6,123+87*sin(i*.09)*p,4));dot(x,123+87*sin(5*p)*p,9,light)',
            'ctx.translate(240,128);ctx.rotate(a);tile(61,0,103,115);dot(0,0,10)',
            'tile(X,Y,135,144);dot(X+108*cos(a),Y+108*sin(a),22)',
            'row(21,i=>dot(x-i*12,120+62*sin(i*.14+a),19-i*.82))',
            'row(6,i=>rect(30+i*72,189-130*min(1,max(0,p*2-i*.19)),56,56))',
          ]
    )[n]
    return stage(r, 'const x=65+p*350;' + body, { drag: true })
  }
  if ([5, 6, 7].includes(g)) return studioPreview(r)
  const code = g === 2 || g === 3
  // Keep the before/after pair relevant to the edit shown in the recording.
  const [sample, example] = {
    0: [
      [t('Catatan tim', 'Team notes'), t('Bab dua', 'Chapter two')],
      [t('Pembuka', 'Intro'), 'Diagram'],
      [t('Kredit foto', 'Photo credit'), t('Catatan kaki', 'Footnote')],
      ['Atlas UI', 'Atlas UX'],
      [t('Danau saat pagi', 'Lake at dawn'), t('Langit mulai terang.', 'The sky grows light.')],
      ['<b>Atlas</b>', '<i>Studio</i>'],
      [t('Bab pertama', 'Chapter one'), t('Judul foto', 'Photo title')],
      ['**Atlas**', '# _Studio_'],
    ],
    1: [
      [
        t('Danau hari ini', 'The lake today'),
        t('Cahaya pagi di tepi danau', 'Morning light by the lake'),
      ],
      [t('Langit cerah', 'Clear skies'), t('Cahaya keemasan', 'Golden light')],
      ['Atlas studo', 'studo 24'],
      ['Atlas  Studio', 'Studio  UI'],
      ['Atlas Studio', 'Studio 24'],
      ['UI UX UI', 'UX UX UI'],
      ['# Atlas\n**Studio**', '*Atlas*'],
      ['Atlas UI', 'Atlas UX'],
    ],
    2: [
      ['const size = Math.round((12 + 20) / 2)', 'Math.round((12 + 20) / 2'],
      ['if (size) {\n  draw()\n}', 'if (size) {\n  resize()\n}'],
      ['const size = 16\nconst width = 20', 'const x = 8\nconst y = 4'],
      ['const size = 16\nconst grid = 8', 'const left = 4\nconst step = 8'],
      ['size = 16\nw = size * 2', 'grid = 4\nx = 8\ny = 24'],
      ['const size = 16\nuse(size)', 'const gap = 8\nuse(gap)'],
      ['size = 16\nw = size * 2', 'size = 16\nw = size + size'],
      ['size = 16\nw = size * 2', 'size = 24\nh = size / 2'],
      ['const size = 16', 'const gap = 8'],
    ],
    3: [
      ['size = 16', 'size = 20'],
      ['16', '24'],
      ['16', '20'],
      ['size = 16', 'gap = 8'],
      ['size = 16', 'padding = 12'],
      ['size = 12\nsize = 16', 'size = 12\nsize = 24'],
      ['size  =  12', 'size = 16'],
      ['size = 16', 'gap = size / 2'],
      ['16', '20'],
      ['size = 16', 'gap = 8'],
    ],
    8: [
      [t('Draf pertama', 'First draft'), t('Draf kedua', 'Second draft')],
      [t('Panduan warna', 'Colour guide'), t('Galeri foto', 'Photo gallery')],
      ['18 Jun', '19 Jun'],
      [t('Kredit foto', 'Photo credits'), t('Lisensi', 'License')],
      ['Atlas Studio', 'Atlas UI 2026'],
      [t('Galeri Atlas', 'Atlas gallery'), t('Panduan Atlas', 'Atlas guide')],
      ['Atlas Studio', 'Atlas Design'],
      ['atlas', 'atlas-ui'],
      ['/studio', t('/galeri', '/gallery')],
      [t('Panduan warna', 'Colour guide'), t('Tata letak', 'Layout')],
    ],
  }[g][n]
  const expr = {
    0: [
      '"# "+v',
      'v+"\\n+ Atlas"',
      '"◆ "+v',
      'v+"\\n"+v',
      'v',
      'v.replace(/<[^>]*>/g,"")',
      'v.toUpperCase()',
      'v.replace(/[*_#]/g,"")',
    ],
    1: [
      'v.split(/\\s+/).filter(Boolean).length+" ' + t('kata', 'words') + '"',
      '(v.length/Math.max(1,v.split(" ").length)).toFixed(1)+" ' +
        t('karakter per kata', 'characters per word') +
        '"',
      'v.replaceAll("studo","studio")',
      'v.replaceAll("  "," ")',
      'v.replaceAll("Studio","Atelier")',
      'JSON.stringify(v.toLowerCase().split(/\\W+/).filter(Boolean).reduce((a,w)=>{a[w]=(a[w]||0)+1;return a},Object.create(null)))',
      'v.match(/[*_#]/g)?.length||"0"',
      '"[1] "+v+" (2026)"',
    ],
    2: [
      `(()=>{const pairs={"(":")","[":"]","{":"}"},stack=[];for(const ch of v){if(pairs[ch])stack.push(pairs[ch]);else if(")]}".includes(ch)&&stack.pop()!==ch)return "× "+ch}return stack.length?"… "+stack.reverse().join(" "):"✓ ( )  [ ]  { }"})()`,
      '"│ "+v.replaceAll("\\n","\\n│ ")',
      'v.replaceAll("const","│const")',
      'v.split("\\n").map(s=>s.slice(6,10)).join("\\n")',
      'v.replace(/[^\\n]/g,"▪")',
      'v.split("\\n")[0]',
      '"size × "+(v.split("size").length-1)',
      'v.replaceAll("size","height")',
      'v.replaceAll("const","let")',
    ],
    3: [
      '"− size = 12\\n+ "+v',
      '"12  │  "+v',
      '"12  │  14  │  "+v',
      '"Ayu · 2026   "+v',
      '"✓ + "+v',
      'v.split("\\n").at(-1)',
      'v.replaceAll(" ","")',
      'v.replaceAll("size","[size]")',
      '"<<<< A\\n"+v+"\\n====\\n12\\n>>>> B"',
      '"@@ +1,2 @@\\n+ "+v',
    ],
    8: [
      '"Preview · "+v',
      '"18 Jun · "+v',
      'v+" · 08:30 WIB"',
      'v?"✓ "+v:"×"',
      'v.toLowerCase().replace(/[^a-z0-9]+/g,"-")',
      '"example.org\\n"+v.slice(0,55)',
      '"1200 × 630\\n"+v',
      '"example.org/"+encodeURIComponent(v)',
      'v+" → /atlas"',
      'v+" · ' + t('Draf', 'Draft') + '"',
    ],
  }[g][n]
  return editor(r, sample, expr, {
    label: name,
    example,
    type: 'textarea',
    css:
      (code
        ? 'textarea,output{font-family:var(--display);font-variant-numeric:tabular-nums}'
        : g === 0 && [4, 6].includes(n)
          ? 'output{font-size:1.4rem}'
          : '') +
      (code || ['d399a', 'd401a'].includes(r.id)
        ? '@media(max-height:380px){.subject{margin-block:.375rem}.surface{padding:.7rem;gap:.6rem}.surface textarea{height:70px;min-height:60px;padding:.42rem .7rem}.surface output{line-height:1.37;padding:.5rem .7rem}}'
        : ''),
    simulation: g === 8 || g === 3,
  })
}
