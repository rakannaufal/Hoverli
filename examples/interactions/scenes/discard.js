import { t, $, icon } from '../ui.js'
import { panel, feedback } from '../form.js'
panel(
  t('Catatan rapat', 'Meeting notes'),
  `<textarea aria-label="${t('Catatan', 'Notes')}" maxlength="240" rows="2">${t('Bahas prototipe', 'Review prototype')}</textarea><div class="buttons" id="edit"><button id="close">${t('Tutup', 'Close')}</button><button id="save" class="primary">${t('Simpan', 'Save')}</button></div><div id="confirm" hidden><output>${t('Buang perubahan?', 'Discard changes?')}</output><div class="buttons"><button id="cancel">${t('Batal', 'Cancel')}</button><button class="primary" id="discard">${t('Buang', 'Discard')}</button></div></div><button hidden id="open">${icon('file')}${t('Buka catatan', 'Open notes')}</button>`,
  `textarea{resize:none}#confirm output{display:block;margin-bottom:8px}`,
)
const field = $('textarea')
let saved = field.value
function mode(key) {
  for (const id of ['edit', 'confirm', 'open']) $('#' + id).hidden = id !== key
  field.hidden = key === 'open'
  field.readOnly = key === 'confirm'
  const target = key === 'edit' ? field : key === 'confirm' ? $('#cancel') : $('#open')
  target.focus()
  feedback($('#' + key))
}
$('#save').onclick = () => {
  saved = field.value
  mode('open')
}
$('#close').onclick = () => mode(field.value === saved ? 'open' : 'confirm')
$('#discard').onclick = () => {
  field.value = saved
  mode('open')
}
$('#cancel').onclick = $('#open').onclick = () => mode('edit')
$('.panel').onkeydown = (e) => {
  if (e.key === 'Escape' && !$('#confirm').hidden) {
    e.preventDefault()
    mode('edit')
  }
}
