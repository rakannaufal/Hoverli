// Stable, URL-safe identifiers are shared by filters, the public API and saved boards.
export const engines = {
  css: 'HTML / CSS',
  js: 'JavaScript',
  gsap: 'GSAP',
  motion: 'Motion',
  animejs: 'Anime.js',
  animatecss: 'Animate.css',
  tweenjs: 'Tween.js',
  svgjs: 'SVG.js',
  matterjs: 'Matter.js',
  typedjs: 'Typed.js',
  scrollcss: 'CSS Scroll-driven Animations',
  glsl: 'WebGL 2 / GLSL',
  lenis: 'Lenis',
  locomotive: 'Locomotive Scroll',
  aos: 'AOS',
  scrollmagic: 'ScrollMagic',
  rellax: 'Rellax.js',
  sal: 'Sal.js',
  velocity: 'Velocity.js',
  popmotion: 'Popmotion',
  mojs: 'Mo.js',
  lottie: 'Lottie',
  autoanimate: 'AutoAnimate',
  three: 'Three.js',
  spring: 'React Spring',
  theatre: 'Theatre.js',
  ogl: 'OGL',
  webgl: 'WebGL 2',
  webgpu: 'WebGPU',
  pixi: 'PixiJS',
  babylon: 'Babylon.js',
  curtains: 'Curtains.js',
  particles: 'tsParticles',
  barba: 'Barba.js',
  observer: 'IntersectionObserver',
  canvas: 'Canvas 2D',
  waapi: 'Web Animations API',
}

// Centered standalone controls. Allow for both translations and the entire
// action, including the tooltip or confirmation. Edge toasts need the full frame.
const controlWidths = new Map()
for (const [width, ids] of [
  [360, 'c01a c53a p33a p34a p35a i04a'],
  [
    450,
    'q01a c08a t29a t40a t25a d08a i02a j02a m01a m04a n03a s06a c51a c59a c60a d29a p54a j29a j30a c44a i56a c66a',
  ],
  [
    570,
    'c25a p53a c65a c56a p52a h40a p61a g93a c43a t24a t28a d06a c52a p50a p21a c14a c46a k10a p40a',
  ],
  [600, 'b01a b118a d03a d20a d25a j01a r05a c02a p08a p09a p63a h41a p46a g109a'],
  [660, 'c17a'],
  [780, 'c54a'],
]) {
  for (const id of ids.split(' ')) controlWidths.set(id, width)
}

// Crop the illustration from the 900 x 480 recording. Leave the controls in the live demo.
export function cardViewport(engine, id) {
  // New interactive lessons fill the frame. The older A970–A976 scroll series still uses the V8 crop.
  if (/^[bcdefgjklmors]97\da$/.test(id)) return
  // These stand-alone panels use the full height, including the drawing pad.
  if (/^(?:s538|l960|j401|p411|r398|f799|j402|j82)a$/.test(id)) return
  // Reserve space for wrapped toolbars, and include the taller stacked prints.
  // All crops stay centred horizontally and keep the 15:8 card ratio.
  if (/^[cfplt][6-9]\d{2}a$/.test(id)) {
    const n = Number(id.slice(1, 4))
    if (
      id === 'l634a' ||
      (id[0] === 't' && n >= 641 && n <= 768) ||
      (id[0] === 'f' && n >= 768 && n <= 798) ||
      (id[0] === 'p' && n >= 861 && n <= 905)
    )
      return { left: 150, top: 10, width: 600, height: 320 }
    if (id === 'l635a') return { left: 150, top: 24, width: 600, height: 320 }
    if (id[0] === 'c' && n >= 783 && n <= 790) return { left: 150, top: 36, width: 600, height: 320 }
    if (id[0] === 'p' && ((n >= 683 && n <= 684) || (n >= 783 && n <= 786) || n === 789))
      return { left: 135, top: 38, width: 630, height: 336 }
  }
  // The V8 stage sits above its controls. Scrub Preview and Audio Waveform
  // keep their original dictionary IDs.
  if (/^[a-t][6-9]\d{2}a$/.test(id) || id === 'e06a' || id === 'e96a')
    return { left: 150, top: 32, width: 600, height: 320 }
  // Keep the largest button panel in view, between the caption (ends at 120.5px)
  // and the first replay or hold action (starts at 334.5px).
  if (/^(?:p3(?:[0-7]\d|80)|c3(?:5[5-9]|6[0-4]))a$/.test(id))
    return { left: 255, top: 124, width: 390, height: 208 }
  if (/^[a-t][3-9]\d{2}a$/.test(id)) return { left: 90, top: 48, width: 720, height: 384 }
  const width = controlWidths.get(id)
  if (width) {
    const height = (width * 8) / 15
    return { left: (900 - width) / 2, top: (480 - height) / 2, width, height }
  }
  // Keep small icon transitions legible in the 270px gallery thumbnail. The
  // corresponding target, label and state still fit in both languages.
  if (['p25a', 'p55a', 'c57a', 't39a'].includes(id))
    return { left: 225, top: 128, width: 450, height: 240 }
  if (['j06a', 'b55a', 'h51a', 'j08a', 'c71a'].includes(id))
    return { left: 165, top: 96, width: 570, height: 304 }
  if (['css', 'js', 'gsap', 'motion', 'animejs'].includes(engine)) return
  if (!Object.hasOwn(engines, engine)) return
  const scroll = ['lenis', 'locomotive', 'aos', 'scrollmagic', 'rellax', 'sal', 'scrollcss']
  const replay = [
    'animatecss',
    'tweenjs',
    'typedjs',
    'matterjs',
    'barba',
    'velocity',
    'popmotion',
    'mojs',
    'lottie',
    'autoanimate',
  ]
  // The 480 x 256 stage sits above a caption, replay button or labeled slider.
  const top =
    engine === 'observer' ? 110 : scroll.includes(engine) ? 86 : replay.includes(engine) ? 81 : 71
  return { left: 210, top, width: 480, height: 256 }
}
