import { choose, type Locale } from '../lib/shared'
export const lang: Locale = document.documentElement.lang === 'en' ? 'en' : 'id'
export const t = choose(lang)
export function el<T extends HTMLElement = HTMLElement>(query: string, root: ParentNode = document): T {
  const result = root.querySelector<T>(query)
  if (!result) throw Error('Missing element ' + query)
  return result
}
export function dataAttr(element: HTMLElement, key: string) {
  const value = element.dataset[key]
  if (!value) throw Error('Missing attribute ' + key)
  return value
}
export function all<T extends HTMLElement = HTMLElement>(selector: string, root: ParentNode = document) {
  return [...root.querySelectorAll<T>(selector)]
}
export function node<K extends keyof HTMLElementTagNameMap>(tag: K, label = '', cls = '') {
  const result = document.createElement(tag)
  result.textContent = label
  if (cls) result.className = cls
  return result
}
export function actionIcon(name: 'check' | 'close') {
  const template = el<HTMLTemplateElement>('#action-icons')
  return el('[data-icon="' + name + '"]', template.content).cloneNode(true)
}
// A fresh request or a change of file retires the previous success indicator.
const confirmations = new WeakMap<HTMLElement, () => void>()
export function resetCopy(button: HTMLElement) {
  confirmations.get(button)?.()
}
export async function copyText(button: HTMLElement, value: string, current: () => boolean = () => true) {
  resetCopy(button)
  let stale = false
  confirmations.set(button, () => {
    stale = true
  })
  let copied = false
  try {
    await navigator.clipboard.writeText(value)
    copied = true
  } catch {
    // The caller supplies a selectable manual fallback.
  }
  if (stale) return 'stale'
  confirmations.delete(button)
  if (!current()) return 'stale'
  if (!copied) return 'manual'
  confirmCopy(button)
  return 'copied'
}
function confirmCopy(button: HTMLElement) {
  const icon = button.querySelector('svg')
  if (!icon) return
  const tick = actionIcon('check')
  icon.replaceWith(tick)
  button.dataset.copied = ''
  const reset = () => {
    window.clearTimeout(timer)
    if (tick.parentNode === button) button.replaceChild(icon, tick)
    delete button.dataset.copied
    confirmations.delete(button)
  }
  const timer = window.setTimeout(reset, 1600)
  confirmations.set(button, reset)
}
export function plainClick(e: MouseEvent) {
  return !e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && e.button === 0
}
export function safeID(id: string) {
  return /^[a-t]\d{2,3}[a-z]$/.test(id)
}
export function feedback(text: string, error = false) {
  const status = el('#feedback')
  status.textContent = text
  status.classList.toggle('error', error)
}
