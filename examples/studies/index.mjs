import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { buildSync } from 'esbuild'
import { definitions } from './terms.mjs'

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8')
const terms = new Map(JSON.parse(read('../catalog.json')).items.map((item) => [item.id, item]))
const css = read('../interactions/controls.css') + read('study.css')
const pointerStyles = read('pointer.css')
const readingStyles = read('reading.css')
const journeyStyles = read('journeys.css')
const featureStyles = read('features/features.css')
const scripts = new Map()
function source(pattern, file = pattern[0]) {
  if (!scripts.has(pattern)) {
    const build = buildSync({
      stdin: {
        contents: `import { ${pattern} } from './${file}.js'; ` +
          (file.startsWith('features/') ? `import { mount } from './features/kit.js'; mount(${pattern})` : `${pattern}()`),
        resolveDir: fileURLToPath(new URL('.', import.meta.url)),
      },
      format: 'iife',
      write: false,
      bundle: true,
      target: 'es2022',
      charset: 'utf8',
    })
    // Keep the IIFE separate from the standalone package's strict-mode directive.
    scripts.set(pattern, ';' + build.outputFiles[0].text)
  }
  return scripts.get(pattern)
}
const topics = {
  A: 'scroll',
  B: 'motion',
  C: 'status',
  D: 'type',
  E: 'effects',
  F: 'gesture',
  G: 'layout',
  H: 'navigation',
  I: 'navigation',
  J: 'input',
  K: 'input',
  L: 'data',
  M: 'status',
  N: 'effects',
  O: 'vector',
  P: 'gesture',
  Q: 'input',
  R: 'data',
  S: 'layout',
  T: 'motion',
}
const goals = {
  A: 'navigate',
  B: 'explain',
  C: 'feedback',
  D: 'explain',
  E: 'compare',
  F: 'explore',
  G: 'organize',
  H: 'navigate',
  I: 'explore',
  J: 'prevent',
  K: 'explore',
  L: 'compare',
  M: 'recover',
  N: 'explore',
  O: 'explore',
  P: 'feedback',
  Q: 'prevent',
  R: 'compare',
  S: 'organize',
  T: 'explain',
}
const advice = {
  scroll: [
    'Hindari gulir paksa saat pengguna sedang membaca.',
    'Avoid forced scrolling while someone is reading.',
    'Sediakan tautan langsung ke bagian tujuan.',
    'Offer a direct link to each destination.',
  ],
  drag: [
    'Hindari seretan sebagai satu-satunya cara memilih nilai presisi.',
    'Avoid drag-only input for precise choices.',
    'Sediakan tombol bertahap atau pilihan posisi.',
    'Offer step buttons or preset positions.',
  ],
  hover: [
    'Layar sentuh tidak memiliki lintasan kursor.',
    'Touchscreens have no hover path.',
    'Buka submenu dengan tombol.',
    'Open the submenu with a button.',
  ],
  input: [
    'Jangan hilangkan nilai awal saat masukan belum lengkap.',
    'Keep the original value while input is incomplete.',
    'Tawarkan nilai contoh yang bisa dipilih.',
    'Offer selectable presets.',
  ],
  focus: [
    'Pastikan fokus tetap terlihat saat ukuran layar berubah.',
    'Keep focus visible when the viewport changes.',
    'Letakkan bilah di dalam alur halaman.',
    'Keep the bar in document flow.',
  ],
  press: [
    'Tampilkan hasil di dekat tindakan dan hindari perubahan yang sulit dibatalkan.',
    'Show the outcome near the action and avoid irreversible changes.',
    'Tampilkan perbandingan keadaan awal dan akhir.',
    'Show the initial and final states side by side.',
  ],
}
function lesson(line, file = 'journeys') {
    const [meta, title, enTitle, hint, enHint, caution, enCaution, alt, enAlt, aliases] = line.split('|')
    const [pattern, component, trigger, goal] = meta.split(' ')
    const term = terms.get(pattern)
    const [name, where, enWhere, why, enWhy] = term
      ? [term.name, term.use_case, term.use_case_en, term.description, term.description_en]
      : definitions[pattern]
    const topic = file !== 'journeys' ? topics[pattern[0]] : aliases.startsWith('form')
      ? 'input'
      : ['message', 'progress', 'list'].includes(component)
        ? 'status'
        : 'navigation'
    return {
      key: 'study-' + pattern,
      pattern,
      id: pattern.toLowerCase() + 'a',
      name,
      component,
      trigger,
      goal,
      topic,
      mode: 'interactive',
      render(t) {
        const label = t(title, enTitle),
          instruction = t(hint, enHint),
          result = t(why, enWhy)
        return {
          title: label,
          instruction,
          why: result,
          where: t(where, enWhere),
          caution: t(caution, enCaution),
          alt: t(alt, enAlt),
          aliases: name + ' ' + aliases,
          stages: [label, instruction, result],
          engine: 'js',
          html: `<main><section class="panel stack" data-lesson="${pattern}"><header><h2>${label}</h2><button id="restart" aria-label="${t('Ulangi demo', 'Reset demo')}" title="${t('Ulangi demo', 'Reset demo')}"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4v6h6M4 10a8 8 0 1 1 1 7"/></svg></button></header><div id="stage"></div><div id="controls"></div><output aria-live="polite"></output></section></main>`,
          css: css + journeyStyles + (file === 'journeys' ? '' : featureStyles),
          get js() {
            return source(pattern, file)
          },
        }
      },
    }
}
export const journeys = read('journeys.txt').trim().split('\n').map(line => lesson(line))
export const features = read('features/index.txt').trim().split('\n').map(line => {
  const [id, file, component, trigger, goal, title, titleEn, hint, hintEn] = line.split('|')
  const [warning, warningEn, alt, altEn] = advice[trigger]
  return lesson([[id, component, trigger, goal].join(' '), title, titleEn, hint, hintEn,
    warning, warningEn, alt, altEn, 'fitur web web features ' + file].join('|'), 'features/' + file)
})
export const studies = read('catalog.txt')
  .trim()
  .split('\n')
  .map((line) => {
    const [meta, title, enTitle, idHint, enHint, idAlt, enAlt] = line.split('|')
    const [pattern, component, trigger] = meta.split(' ')
    const term = terms.get(pattern)
    const [name, where, enWhere, why, enWhy] = term
      ? [term.name, term.use_case, term.use_case_en, term.description, term.description_en]
      : definitions[pattern]
    const [warn, risk, alt, alternative] = advice[trigger]
    const engine = pattern[0] === 'T' ? 'gsap' : 'js'
    return {
      key: 'study-' + pattern,
      pattern,
      id: pattern.toLowerCase() + 'a',
      name,
      component,
      trigger,
      mode: 'interactive',
      topic: pattern === 'C970' ? 'loading' : topics[pattern[0]],
      goal: goals[pattern[0]],
      render(t) {
        const label = t(title, enTitle),
          instruction = t(idHint, enHint),
          result = t(why, enWhy)
        return {
          title: label,
          where: t(where, enWhere),
          why: result,
          caution: t(warn, risk),
          alt: t(idAlt || alt, enAlt || alternative),
          aliases: pattern === 'Q51' ? name + ' dark mode darkmode mode gelap theme switch' : pattern === 'G41' ? 'Auto-Fill Grid' : name,
          instruction,
          stages: [label, instruction, result],
          engine,
          html: `<main><section class="panel stack"><h2>${label}</h2><div id="stage"></div><div id="controls"></div><output aria-live="polite"></output></section></main>`,
          css: pattern === 'Q51' ? css + readingStyles : trigger === 'drag' || trigger === 'hover' ? css + pointerStyles : css,
          get js() {
            return source(pattern)
          },
        }
      },
    }
  })
  .concat(journeys, features)
