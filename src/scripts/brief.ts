import type { Board } from '../lib/pro'
import type { Locale } from '../lib/shared'
import { api } from './service'
import { node } from './dom'

export async function briefText(board: Pick<Board, 'id' | 'version'>, locale: Locale) {
  const { text } = await api<{ text: string }>('boards/' + board.id + '/brief', 'POST', {
    version: board.version,
    locale,
  })
  return text
}
export async function downloadBrief(board: Pick<Board, 'id' | 'version'>, locale: Locale) {
  saveText(await briefText(board, locale), locale)
}
export function saveText(text: string, locale: Locale) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }))
  const link = node('a')
  link.href = url
  link.download = 'hoverli-brief-' + locale + '.txt'
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
