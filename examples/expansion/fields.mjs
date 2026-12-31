import { still, slider, esc } from './kit.mjs'
import { formInputs } from './form-inputs.mjs'
import { formOptions } from './form-options.mjs'
export const fieldStyle = `.surface{display:grid;gap:1rem}.surface label{font-weight:650;font-size:.93rem;display:grid;gap:.45rem}input:not([type=range]),select,textarea{display:block;width:100%;border:1px solid var(--field-line);border-radius:var(--field);padding:.65rem .8rem;background:white;font-size:1rem}output{overflow-wrap:anywhere}section>output{padding:.8em 1em;background:var(--selected);border-radius:var(--field);white-space:pre-wrap}`
// Expressions come from the authored lessons. User input is only rendered as text.
export function editor(
  r,
  sample,
  expr,
  {
    label,
    example,
    markup = '',
    css = '',
    setup = '',
    effect = '',
    type = 'text',
    simulation = false,
  } = {},
) {
  const { t, name } = r
  const options = Array.isArray(sample)
  if (!options && (!example || example === sample)) throw Error('Missing edit for ' + r.id)
  const edit = ' id="entry" data-example="' + esc(example ?? '') + '"'
  const input = options
    ? '<select>' + sample.map((x) => '<option>' + esc(x) + '</option>').join('') + '</select>'
    : type === 'textarea'
      ? '<textarea' +
        edit +
        ' maxlength="512" rows="3" spellcheck="false">' +
        esc(sample) +
        '</textarea>'
      : '<input' +
        edit +
        ' type="' +
        type +
        '" maxlength="120" autocomplete="off" value="' +
        esc(sample) +
        '">'
  const html =
    '<div class="legend">' +
    esc(name) +
    '</div><section class="surface">' +
    markup +
    '<label>' +
    esc(label || t(...r.group)) +
    input +
    '</label><output aria-live="polite"></output></section>'
  const script = `const field=document.querySelector("select,input,textarea")
 const result=document.querySelector("output")
 ${setup}
 function update(){
 const v=field.value.trim(),k=field.selectedIndex
 const answer=${expr}
 result.textContent=String(answer||${JSON.stringify(t('Masukkan nilai', 'Enter a value'))})
 ${effect}
 }
 field.addEventListener("${options ? 'change' : 'input'}",update)
 update()`
  return {
    ...still(r, html, fieldStyle + css),
    simulation,
    js: script,
    trigger: 'input',
    mode: 'interactive',
    task: options
      ? t('Pilih opsi lain dan perhatikan hasilnya.', 'Choose a different option to compare the result.')
      : t('Ubah data contoh untuk melihat hasilnya.', 'Edit the sample value to see the result.'),
  }
}
export function forms(r) {
  const { g, n, t } = r
  if (g === 3) {
    const styles = [
      'transform:rotate(calc(var(--p)*360deg))',
      'opacity:var(--p)',
      'background:linear-gradient(90deg,#101214 calc(var(--p,.35)*100%),#dbe4eb 0)',
      'border-radius:calc(var(--p)*72px)',
      'box-shadow:0 5px calc(40px*var(--p)) #101214',
      'letter-spacing:calc(18px*var(--p))',
      'width:calc(64px + var(--p)*100px);aspect-ratio:3/2;height:auto',
      'transform:translateX(calc((var(--p) - .5)*118px))',
      'transform-origin:calc(var(--p)*100%) center;transform:rotate(32deg)',
      'mix-blend-mode:var(--mix)',
    ]
    return slider(
      r,
      '<div class="legend">' +
        esc(r.name) +
        '</div><section class="surface"><div>' +
        ([1, 2, 9].includes(n) ? '' : 'Aa') +
        '</div></section>',
      `section{min-height:193px;display:grid;place-items:center;background:linear-gradient(90deg,white 50%,#dbe4eb 50%)}section div{display:grid;place-items:center;background:var(--accent);color:white;font-weight:800;width:120px;height:96px;${styles[n]}}@media(max-height:380px){.subject{gap:.55rem;margin-block:.4rem}section{min-height:170px;overflow:hidden}}`,
      `function paint(p){main.style.setProperty('--p',p);const mode=['multiply','screen','difference'][Math.min(2,Math.floor(p*3))];main.style.setProperty('--mix',mode);${n === 9 ? 'value.textContent=mode' : n === 0 ? 'value.textContent=Math.round(p*360)+"°"' : ''}}`,
      t('Nilai', 'Value'),
    )
  }
  if ([0, 2, 7].includes(g)) {
    if (g === 7 && n === 1) {
      const hint = JSON.stringify(t('Maksudmu ', 'Did you mean '))
      return editor(
        r,
        'ayu@gmial.com',
        `/^[^@\\s]+@(gmial|gamil|gmai)\\.com$/i.test(v)?${hint}+v.split("@")[0]+"@gmail.com?":/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(v)?v:${JSON.stringify(t('Periksa alamat email', 'Check the email address'))}`,
        { label: 'Email', example: 'ayu@gmail.com', simulation: true },
      )
    }
    if (g === 7 && n === 6) {
      return editor(
        r,
        '14:30',
        `!v?${JSON.stringify(t('Pilih waktu', 'Choose a time'))}:v>"12:00"&&v<"15:00"?${JSON.stringify(t('Bentrok dengan jadwal 13.00–15.00', 'Overlaps the 13:00–15:00 slot'))}:${JSON.stringify(t('Jadwal tersedia', 'Time available'))}`,
        {
          label: t('Jam mulai sesi satu jam', 'Start time for a one-hour session'),
          example: '15:00',
          type: 'time',
          simulation: true,
        },
      )
    }
    return formInputs(r)
  }
  return formOptions(r)
}
