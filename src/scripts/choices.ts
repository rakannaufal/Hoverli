import { simpleText } from '../lib/shared'

type Choice = [id: string, title: string, version: string, engines: string[], revisions: string[], alternate: string[]]

export async function loadChoices(control: HTMLElement): Promise<Choice[]> {
  const path = control.dataset.choices || ''
  if (!/^\/library\/choices-[a-f0-9]{12}\.json$/.test(path)) throw Error('invalid')
  const response = await fetch(path, { signal: AbortSignal.timeout(15000) })
  if (!response.ok) throw Error('offline')
  const text = await response.text()
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  const hash = Array.from(new Uint8Array(digest, 0, 6), (n) => n.toString(16).padStart(2, '0')).join('')
  if (!path.includes(hash)) throw Error('invalid')
  return JSON.parse(text)
}

export function optionsFor<T extends {value: string; label: string}>(choices: T[], input: string, selected = '') {
  const query = simpleText(input)
  const words = query.split(' ')
  const matches = []
  for (const choice of choices) {
    if (choice.value === selected) continue
    if (query) {
      const text = simpleText(choice.value + ' ' + choice.label)
      if (!words.every((word) => text.includes(word))) continue
    }
    matches.push(choice)
    if (matches.length === 20) break
  }
  const current = selected && choices.find((item) => item.value === selected)
  if (current) matches.unshift(current)
  return matches
}
