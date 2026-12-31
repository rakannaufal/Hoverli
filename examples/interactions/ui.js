export const main = document.querySelector('main')
export const t = (id, en) => (document.documentElement.lang === 'id' ? id : en)
export const $ = (s) => main.querySelector(s)
export const all = (s) => [...main.querySelectorAll(s)]
export const motion = matchMedia('(prefers-reduced-motion:reduce)')
export const cleanup = (fn) => window.addEventListener('pagehide', fn, { once: true })
export const color = (name) =>
  getComputedStyle(document.documentElement)
    .getPropertyValue('--' + name)
    .trim()
export const accent = color('action')
export const repeat = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('')
const icons = {
  check: 'M4 13l5 5L20 6',
  down: 'M5 9l7 7 7-7',
  right: 'M4 12h16m-7-7 7 7-7 7',
  close: 'M5 5l14 14M5 19 19 5',
  bell: 'M5 10a7 7 0 0114 0c0 6 2 5 2 7H3c0-2 2-1 2-7M10 20q2 3 4 0',
  sun: 'M17 12a5 5 0 11-10 0 5 5 0 0110 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  search: 'M18 10.5A7.5 7.5 0 1 1 3 10.5a7.5 7.5 0 1 1 15 0M16 16l5 5',
  sort: 'M3 6h12M3 12h8M3 18h4m11-8v11m-4-4 4 4 4-4',
  file: 'M5 3h9l5 5v13H5zM14 3v6h5M9 13h6m-6 4h4',
  image: 'M3 4h18v16H3zM3 17l6-6 4 4 3-3 5 5M16 8h.05',
  play: 'M6 4v16l13-8z',
  replay: 'M3 10a9 9 0 119 11 9 9 0 01-8-5M3 4v6h6',
  bag: 'M3 7h18l-1 14H4zM8 9V6a4 4 0 118 0v3',
  clock: 'M21 12a9 9 0 11-18 0 9 9 0 0118 0M12 7v6l3 2',
  pin: 'M19 9q0 5-7 13Q5 14 5 9a7 7 0 1114 0M14.5 9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0',
  box: 'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5m-9 5v10M7 5l9 5',
  truck:
    'M2 17V6h12v11H8M2 17h2m10-8h5l3 4v4h-1m-7 0h3M8 17a2 2 0 11-4 0 2 2 0 014 0M21 17a2 2 0 11-4 0 2 2 0 014 0',
}
export const icon = (k) =>
  `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[k]}"/></svg>`
export function mount(html, css = '') {
  main.innerHTML = html
  if (css) {
    const sheet = document.createElement('style')
    sheet.textContent = css
    document.head.append(sheet)
  }
}
