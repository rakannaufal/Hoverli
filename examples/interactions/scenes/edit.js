import { t, $ } from '../ui.js'
import { panel, feedback } from '../form.js'
panel(
  t('Nama proyek', 'Project name'),
  `<button id="title">${t('Jelajah Bali', 'Bali trip')}</button><div class="stack" hidden><input aria-label="${t('Judul', 'Title')}" maxlength="28"><div class="buttons"><button id="cancel">${t('Batal', 'Cancel')}</button><button class="primary">${t('Simpan', 'Save')}</button></div></div>`,
  `#title{color:var(--action);font-size:1.5rem;overflow-wrap:anywhere;min-height:68px}`,
)
const title = $('#title'),
  input = $('input'),
  form = $('.panel>div')
title.onclick = () => {
  input.value = title.textContent
  title.hidden = true
  form.hidden = false
  input.focus()
  input.select()
}
function finish(save) {
  if (save && !input.value.trim()) {
    input.focus()
    return
  }
  if (save) title.textContent = input.value.trim()
  title.hidden = false
  form.hidden = true
  title.focus()
  feedback(title)
}
$('#cancel').onclick = () => finish(false)
$('.primary').onclick = () => finish(true)
input.onkeydown = (e) => {
  if (['Enter', 'Escape'].includes(e.key)) {
    e.preventDefault()
    finish(e.key === 'Enter')
  }
}
