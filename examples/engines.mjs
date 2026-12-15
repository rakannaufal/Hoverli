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

// Crop the illustration from the 900 x 480 recording. Leave the controls in the live demo.
export function cardViewport(engine) {
  if (['webgpu', 'pixi', 'babylon', 'curtains', 'particles', 'canvas', 'waapi'].includes(engine))
    return { left: 210, top: 69, width: 480, height: 256 }
  if (engine === 'observer') return { left: 210, top: 110, width: 480, height: 256 }
  if (engine === 'barba') return { left: 210, top: 82, width: 480, height: 256 }
  if (['three', 'spring', 'theatre', 'ogl', 'webgl'].includes(engine))
    return { left: 210, top: 69, width: 480, height: 256 }
  if (['lenis', 'locomotive', 'aos', 'scrollmagic', 'rellax', 'sal'].includes(engine))
    return { left: 210, top: 86, width: 480, height: 256 }
  if (['velocity', 'popmotion', 'mojs', 'lottie', 'autoanimate'].includes(engine))
    return { left: 210, top: 82, width: 480, height: 256 }
  if (!['animatecss', 'tweenjs', 'typedjs', 'matterjs', 'svgjs', 'scrollcss', 'glsl'].includes(engine))
    return
  const top = engine === 'svgjs' || engine === 'glsl' ? 69 : engine === 'scrollcss' ? 86 : 82
  return { left: 210, top, width: 480, height: 256 }
}
