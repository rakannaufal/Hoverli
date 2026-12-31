import { el, t } from './dom'

export const selectedDemos = new Map<string, { name: string; engine: string }>()
export function compareControl(li: HTMLElement, id: string, name: string, engine = '') {
  let button = li.querySelector<HTMLButtonElement>('[data-compare]')
  if (!button) {
    const template = el<HTMLTemplateElement>('#compare-template')
    button = el<HTMLButtonElement>('button', template.content).cloneNode(true) as HTMLButtonElement
    button.dataset.compare = id
    button.dataset.engine = engine
    button.title = t('Bandingkan ', 'Compare ') + name
    button.setAttribute('aria-label', button.title)
    li.append(button)
  }
  button.setAttribute('aria-pressed', String(selectedDemos.has(id)))
}
