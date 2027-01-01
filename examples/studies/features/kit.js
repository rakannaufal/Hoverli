import {
  t,
  stage,
  controls,
  el,
  div,
  out,
  btn,
  field,
  range,
  bar,
  width,
  scene,
  path,
  dot,
  draw,
  reduced,
  change,
  seq,
  scroll,
  line,
} from '../ui.js'
import { art } from '../workbench.js'
export {
  t,
  stage,
  controls,
  el,
  div,
  out,
  btn,
  field,
  range,
  bar,
  width,
  scene,
  path,
  dot,
  draw,
  reduced,
  change,
  seq,
  scroll,
  line,
  art,
}

// Each preview owns its state. Reset also cancels listeners and playback.
export function mount(start) {
  let clean
  function reset() {
    clean?.()
    stage.replaceChildren()
    controls.replaceChildren()
    out('')
    const stop = start()
    clean = typeof stop === 'function' ? stop : null
  }
  document.querySelector('#restart').onclick = reset
  window.addEventListener('pagehide', () => clean?.(), { once: true })
  reset()
}
export const row = (p = stage) => div('strip', p)
export const box = (p = stage) => div('note stacked', p)
export const txt = (s, p = stage, cls = '') => el('div', p, cls, s)
export const note = (s, p = stage) => txt(s, p, 'hint')
export const set = (e, s) => {
  e.textContent = t(s)
}
export function go(label, fn, p = controls) {
  const b = btn(label, fn, p)
  b.className = 'primary'
  b.dataset.sample = ''
  return b
}
export function select(labels, fn, p = stage, start = 0) {
  const g = row(p)
  const buttons = labels.map((s, i) => btn(s, () => pick(i), g))
  function pick(i) {
    pick.current = i
    buttons.forEach((b, n) => {
      b.setAttribute('aria-pressed', String(i === n))
    })
    fn(i)
  }
  pick(start)
  return pick
}
export function check(label, initial, fn, p = stage) {
  const l = el('label', p, 'check')
  const e = field(label, '', () => fn(e.checked), l, 'checkbox')
  e.checked = initial
  el('span', l, '', label)
  return e
}
export function input(label, value, fn, p = stage) {
  const e = field(label, value, fn, p)
  e.autocomplete = 'off'
  e.maxLength = 60
  return e
}
export function choices(label, items, fn, p = stage) {
  const l = el('label', p, '', label)
  const e = el('select', l)
  items.forEach((item, i) => {
    el('option', e, '', item).value = String(i)
  })
  e.onchange = () => fn(e.selectedIndex)
  return e
}
export function advance(selectIndex, n, label, p = controls) {
  return go(label, () => selectIndex((selectIndex.current + 1) % n), p)
}
export const price = (n) => 'Rp' + n.toLocaleString('id-ID')
export function stepList(names, values, action, render) {
  let i = 0
  const steps = div('steps')
  const panel = box()
  function paint() {
    steps.replaceChildren()
    names.forEach((_, j) => {
      el('i', steps, j <= i ? 'done' : '')
    })
    panel.replaceChildren()
    el('strong', panel, '', names[i])
    txt(values[i], panel)
    render?.(i, panel)
    out(i + 1 + ' / ' + names.length)
    set(next, i === names.length - 1 ? 'Ulangi|Replay' : Array.isArray(action) ? action[i] : action)
  }
  const next = go('', () => {
    i = (i + 1) % names.length
    paint()
  })
  paint()
}
export function popup(title, body, close) {
  const dlg = el('dialog')
  dlg.setAttribute('aria-label', t(title))
  const content = div('stacked', dlg)
  el('strong', content, '', title)
  txt(body, content)
  const b = go('Tutup|Close', () => dlg.close(), content)
  dlg.onclose = () => {
    dlg.remove()
    close()
  }
  dlg.showModal()
  b.focus()
}
export function download(name, content) {
  const a = document.createElement('a')
  const url = URL.createObjectURL(new Blob([content], { type: 'text/plain' }))
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
