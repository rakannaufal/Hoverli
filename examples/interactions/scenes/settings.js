import { t, all, icon } from '../ui.js'
import { panel } from '../form.js'
const options = t(
  ['Pesanan daring', 'Antar ke rumah', 'Ambil di toko'],
  ['Online orders', 'Home delivery', 'Store pickup'],
)
panel(
  t('Pengaturan toko', 'Shop settings'),
  options
    .map(
      (s, i) =>
        `<button role="switch" aria-checked="${i !== 2}" class="between">${s}<span><i>${icon('check')}</i></span></button>`,
    )
    .join(''),
  `.panel{gap:6px}.panel button{background:none;border:0;outline-offset:-3px;border-radius:var(--sm);text-align:left;min-height:64px;padding:0 6px}.panel button:first-of-type{border-bottom:1px solid var(--line);border-radius:0;font-size:1.1rem}.panel button:disabled{cursor:not-allowed}.panel span{width:62px;height:36px;flex:none;display:block;background:var(--field-line);border-radius:20px;padding:4px;transition:background .25s}.panel i{display:grid;place-items:center;height:28px;width:28px;background:var(--paper);border-radius:50%;transition:translate .4s var(--spring),background .2s}.panel svg{width:18px;opacity:0;stroke-width:3}.panel [aria-checked=true] span{background:var(--action)}[aria-checked=true] i{translate:26px 0;background:var(--on)}[aria-checked=true] svg{opacity:1;color:var(--action)}`,
)
const rows = all('button')
rows.forEach((b, i) => {
  b.onclick = () => {
    b.ariaChecked = String(b.ariaChecked !== 'true')
    if (i === 0) for (const child of rows.slice(1)) child.disabled = b.ariaChecked !== 'true'
  }
})
