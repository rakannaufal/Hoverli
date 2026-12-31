import { t, $, all } from '../ui.js'
import { panel } from '../form.js'
panel(
  t('Catatan', 'Notes'),
  `<div class="buttons"><button aria-pressed="false">${t('Tebal', 'Bold')}</button><button aria-pressed="false"><i>${t('Miring', 'Italic')}</i></button><button aria-pressed="false"><u>${t('Garis bawah', 'Underline')}</u></button></div><div contenteditable="true" role="textbox" aria-multiline="true" aria-label="${t('Isi', 'Text')}">${t('Rancang untuk semua orang.', 'Design for everyone.')}</div>`,
  `[contenteditable]{height:120px;overflow:auto;overflow-wrap:anywhere}`,
)
const box = $('[contenteditable]')
const commands = ['bold', 'italic', 'underline']
function update() {
  all('button').forEach((b, i) => {
    b.ariaPressed = String(document.queryCommandState(commands[i]))
  })
}
box.ondrop = (e) => e.preventDefault()
box.onpaste = (e) => {
  e.preventDefault()
  document.execCommand('insertText', false, e.clipboardData.getData('text/plain').slice(0, 500))
}
all('button').forEach((btn, i) => {
  btn.onmousedown = (e) => e.preventDefault()
  btn.onclick = () => {
    const selected = getSelection()
    if (!box.contains(selected.anchorNode) || selected.isCollapsed) {
      box.focus()
      selected.selectAllChildren(box)
    }
    document.execCommand(commands[i])
    update()
  }
})
document.addEventListener('selectionchange', update)
