import { t, $, icon } from '../ui.js'
import { panel, feedback } from '../form.js'
const names = ['Laras', 'Danu', 'Bayu', 'Intan', 'Rani', 'Seno']
panel(
  t('Anggota proyek', 'Project members'),
  `<div class="faces">${names
    .slice(0, 3)
    .map((s) => `<span title="${s}">${s[0]}${s[1].toUpperCase()}</span>`)
    .join(
      '',
    )}<button class="primary" aria-expanded="false" aria-controls="members">+3</button></div><div id="members" hidden>${names.map((s, i) => `<span><i>${i + 1}</i>${s}</span>`).join('')}</div>`,
  `.panel{justify-items:center}.faces{display:flex;align-items:center}.faces>span,.faces button{height:clamp(58px,13vw,78px);aspect-ratio:1;border-radius:50%;display:grid;place-items:center;position:relative;font-size:1.22rem;font-weight:800;padding:0;border:4px solid var(--surface)}.faces>span{background:var(--high);margin-right:-13px;transition:margin .4s var(--spring)}.faces>span:nth-child(2){background:var(--text);color:var(--on)}.faces>span:nth-child(3){background:var(--soft);color:var(--action)}.faces:has([aria-expanded=true])>span{margin-right:0}#members{display:grid;grid-template-columns:1fr 1fr;gap:10px 32px;font-size:1rem}#members span{display:flex;align-items:center;gap:10px}#members i{color:var(--action);font-size:.84rem;font-style:normal}`,
)
const button = $('button'),
  members = $('#members')
function update() {
  button.ariaExpanded = String(!members.hidden)
  button.ariaLabel = members.hidden
    ? t('+3, tampilkan semua anggota', '+3, show all members')
    : t('Tutup daftar', 'Close list')
  button.innerHTML = members.hidden ? '+3' : icon('close')
  if (!members.hidden) feedback(members)
}
button.onclick = () => {
  members.hidden = !members.hidden
  update()
}
update()
