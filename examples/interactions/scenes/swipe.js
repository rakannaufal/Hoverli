import { t, $, icon } from '../ui.js'
import { panel, feedback } from '../form.js'
panel(
  t('Kotak masuk', 'Inbox'),
  `<div id="row"><button id="archive" class="primary" tabindex="-1">${t('Arsip', 'Archive')}</button><button aria-expanded="false" aria-controls="archive" id="item">${icon('file')}${t('Revisi logo', 'Logo review')}<span>‹</span></button></div><div class="between" hidden id="result"><output>${t('Diarsipkan', 'Archived')}</output><button id="undo">${t('Urungkan', 'Undo')}</button></div>`,
  `#row{position:relative;background:var(--action);border-radius:var(--md);overflow:hidden}#row button{height:74px;border:0;border-radius:var(--md)}#archive{position:absolute;right:0;width:94px}#row button:focus-visible{outline-offset:-4px}#archive:focus-visible{outline-color:var(--on)}#item{position:relative;width:100%;justify-content:flex-start;touch-action:pan-y;user-select:none;z-index:1;background:var(--high);color:var(--text)}#item span{font-size:1.6em;margin-left:auto;color:var(--action)}#item svg{color:var(--action)}#item{white-space:nowrap}#item[aria-expanded=true]{padding-left:104px}#item{transition:transform .36s var(--ease),padding-left .36s var(--ease)}@media(max-width:360px){#item[aria-expanded=true] svg{display:none}#item{font-size:.9rem}}`,
)
const item = $('#item'),
  archive = $('#archive')
$('#row').append(archive)
let start,
  from,
  delta = 0,
  open = false
function set(expanded) {
  open = expanded
  item.style.transition = ''
  item.style.transform = 'translateX(' + (open ? -94 : 0) + 'px)'
  item.ariaExpanded = String(open)
  archive.tabIndex = open ? 0 : -1
  archive.inert = !open
  $('span').textContent = open ? '›' : '‹'
}
item.onpointerdown = (e) => {
  start = e.clientX
  from = open ? -94 : 0
  delta = 0
  item.style.transition = 'none'
  item.setPointerCapture(e.pointerId)
}
item.onpointermove = (e) => {
  if (item.hasPointerCapture(e.pointerId)) {
    delta = e.clientX - start
    item.style.transform = 'translateX(' + Math.max(-94, Math.min(0, from + delta)) + 'px)'
  }
}
item.onpointerup = () => set(Math.abs(delta) > 8 ? from + delta < -44 : open)
item.onpointercancel = () => set(open)
item.onclick = (e) => {
  if (!e.detail || Math.abs(delta) <= 8) set(!open)
}
archive.onclick = () => {
  $('#row').hidden = true
  $('#result').hidden = false
  $('#undo').focus()
  feedback($('#result'))
}
$('#undo').onclick = () => {
  $('#result').hidden = true
  $('#row').hidden = false
  set(false)
  item.focus()
  feedback($('#row'))
}
set(false)
