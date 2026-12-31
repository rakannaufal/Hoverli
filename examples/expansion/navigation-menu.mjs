import { esc, still } from './kit.mjs'

const paths = {
  ridge: 'M2 19 10 5l5 9 3-5 5 10ZM7 11l3 2 2-2',
  valley: 'm2 5 10 14L22 5M2 13l4 6m16-6-4 6',
  coast:
    'M8 15a5 5 0 0 1 8-6 5 5 0 0 1 0 6M2 16q3-2 5 0t5 0 5 0 5 0M2 20q3-2 5 0t5 0 5 0 5 0M12 2v2M3 7l2 1m16-1-2 1',
  district: 'M2 21h20M4 21V7l9-4v18m0-12h7v12M8 10v1m0 4v1m8-3v2',
  next: 'm9 6 6 6-6 6',
  back: 'm15 6-6 6 6 6',
  down: 'm6 9 6 6 6-6',
  panel: 'M3 4h18v16H3zM9 4v16',
  pin: 'M8 3h8l-1 7 4 4H5l4-4-1-7ZM12 14v7',
}
const icon = (key) =>
  `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[key]}"/></svg>`

// The four destinations stay in the document so a local selection never waits for a request.
export function navigationMenu(r) {
  const { n, t, name } = r
  const places = [
    ['ridge', t('Puncak', 'Peak')],
    ['valley', t('Lembah', 'Valley')],
    ['coast', t('Pantai', 'Coast')],
    ['district', t('Kota', 'City')],
  ]
  const days = [t('Hari 1', 'Day 1'), t('Hari 2', 'Day 2')]
  const split = n === 3
  const first = [0, 1, null, 2, 0, 1, 2][n]
  const destinations = split ? [0, 2] : n === 5 ? [0, 1, 2] : n === 6 ? [2, 3] : [0, 1, 2, 3]
  const place = (i, rail = false) => {
    const [art, label] = places[i]
    const current = i === first ? ' aria-current="page"' : ''
    const text = rail ? icon(art) + '<span>' + label + '</span>' : label
    return `<button data-place="${i}" aria-label="${label}"${rail ? ` title="${label}"` : ''}${current}>${text}</button>`
  }
  const pictures = destinations
    .map(
      (i) =>
        `<img data-photo="${i}" src="${places[i][0]}.webp" alt="" ${(first === null ? i < 2 : i === first) ? '' : 'hidden'}>`,
    )
    .join('')
  const css = `
.subject{container-type:inline-size}
.surface{padding:clamp(.6rem,2vw,.9rem);display:grid;gap:clamp(.6rem,2vw,1rem);align-items:center;grid-template-columns:auto minmax(0,1fr)}
@container(max-width:14rem){.subject .surface{grid-template-columns:1fr}nav{justify-self:center;width:100%;max-width:100%}}
nav,nav div{display:grid;gap:5px}
nav{min-width:0}
nav button{display:flex;align-items:center;gap:4px;justify-content:center;padding:.4rem;font-size:.88rem;line-height:1.2;color:var(--ink);border-color:transparent}
nav button:focus-visible{outline-offset:-3px}
nav button[aria-current],nav button[aria-pressed=true]{color:var(--accent);border-color:currentColor;background:var(--canvas);font-weight:800}
nav button:is([aria-current],[aria-pressed=true]):focus-visible{box-shadow:inset 0 0 0 3px white;outline-offset:-6px}
nav svg{flex:none}
figure{margin:0;min-width:0;display:grid;gap:.5rem}
.scene{display:flex;overflow:hidden;border-radius:12px;gap:3px;height:clamp(114px,32vw,158px);background:var(--canvas)}
.scene img{border-radius:0;object-fit:cover;min-width:0;flex:1 1 0;height:100%}
output{font-size:.94rem;text-align:center;line-height:1.3;overflow-wrap:anywhere}
@media(prefers-reduced-motion:no-preference){
 .scene img:not([hidden]){animation:appear .22s var(--ease-out)}
 @keyframes appear{from{opacity:.55;transform:scale(1.03)}}
}
`
  const choose = `const menu=document.querySelector('nav')
const caption=document.querySelector('output')
function show(button){
 const ids=button.dataset.place.split(' ')
 for(const image of document.querySelectorAll('[data-photo]')) image.hidden=!ids.includes(image.dataset.photo)
 menu.querySelector('[aria-current]')?.removeAttribute('aria-current')
 button.setAttribute('aria-current','page')
 caption.textContent=button.getAttribute('aria-label')
}
for(const item of menu.querySelectorAll('[data-place]'))item.addEventListener('click',()=>show(item))
`
  const draw = (menu, rules, script, task, why, caution, alt) => ({
    ...still(
      r,
      `<div class="legend">${esc(name)}</div><section class="surface">
        <nav aria-label="${t('Perjalanan', 'Trip')}">${menu}</nav>
        <figure><div class="scene">${pictures}</div><output>${first === null ? days[0] : places[first][1]}</output></figure>
       </section>`,
      css + rules,
      destinations.map((i) => places[i][0] + '.webp'),
    ),
    mode: 'interactive',
    trigger: 'input',
    task,
    why,
    caution,
    alt,
    js: choose + script,
  })
  if (n < 3) {
    const drill = n === 0
    const landing = n === 2
    const groups = days.map((day, i) => {
      const label = t('Tujuan', 'Stops') + ' · ' + day
      const open = !drill && i === 0
      const parent = landing
        ? `<button data-place="${2 * i} ${2 * i + 1}" aria-label="${day}"${i === 0 ? ' aria-current="page"' : ''}>${day}</button>`
        : ''
      const heading = `<button id="day${i}" aria-controls="list${i}" aria-expanded="${open}" aria-label="${label}">${landing ? '' : day}${icon(drill ? 'next' : 'down')}</button>`
      const back = drill
        ? `<button data-back aria-label="${day} · ${t('Kembali', 'Back')}">${icon('back')}${day}</button>`
        : ''
      const list = `<div id="list${i}"${open ? '' : ' hidden'}>${back}${place(i * 2)}${place(i * 2 + 1)}</div>`
      return { heading: `<div class="heading">${parent}${heading}</div>`, list }
    })
    const menu = drill
      ? '<div id="root">' +
        groups.map((g) => g.heading).join('') +
        '</div>' +
        groups.map((g) => g.list).join('')
      : groups.map((g) => g.heading + g.list).join('')
    const script = `const triggers=menu.querySelectorAll('[aria-controls]')
function expand(next){
 for(const button of triggers){
  const list=document.getElementById(button.getAttribute('aria-controls'))
  const open=next===button
  button.setAttribute('aria-expanded',String(open))
  list.hidden=!open
 }
 ${
   drill
     ? `document.querySelector('#root').hidden=!!next
 if(next)document.getElementById(next.getAttribute('aria-controls')).querySelector('button').focus()`
     : ''
 }
}
for(const button of triggers){
 button.addEventListener('click',()=>expand(button.getAttribute('aria-expanded')==='true'?null:button))
}
function closeGroup(){
 const open=menu.querySelector('[aria-expanded="true"]')
 if(!open)return
 expand(null)
 open.focus()
}
${drill ? `for(const back of menu.querySelectorAll('[data-back]')) back.addEventListener('click',closeGroup)` : ''}
menu.addEventListener('keydown',event=>{
 if(event.key==='Escape'&&menu.querySelector('[aria-expanded="true"]')){
  event.preventDefault()
  event.stopPropagation()
  closeGroup()
 }
})`
    return draw(
      menu,
      `.surface{grid-template-columns:min(53%,8.25rem) minmax(0,1fr)}
      .heading{display:flex;align-items:center;gap:2px}
      .heading button{flex:1}
      .heading button[aria-expanded]{justify-content:space-between;background:var(--canvas)}
      .heading button[aria-expanded=true] svg{transform:rotate(.5turn)}
      .heading button[aria-expanded]:only-child,.heading button[data-place]{padding-inline:clamp(.38rem,2.2vw,.75rem)}
      .heading button[aria-expanded]:not(:only-child){flex:0 0 44px;justify-content:center}
      @media(prefers-reduced-motion:no-preference){.heading svg{transition:transform .18s var(--ease-out)}}
      `,
      script,
      [
        t(
          'Buka satu hari, pilih tujuan, lalu tekan Kembali atau Escape.',
          'Open a day, choose a stop, then use Back or Escape.',
        ),
        t(
          'Buka hari kedua dan pilih tujuan. Tekan judul hari untuk menutupnya.',
          'Expand day two and choose a stop. Press the heading again to collapse it.',
        ),
        t(
          'Pilih nama hari untuk melihat dua foto. Tekan panah untuk memilih satu tempat.',
          'Choose a day to see both photos. Use the chevron to pick one stop.',
        ),
      ][n],
      [
        t(
          'Submenu menggantikan daftar utama, jadi satu kolom cukup.',
          'A submenu replaces the parent list, keeping navigation in one column.',
        ),
        t(
          'Judul kelompok lain tetap terlihat saat satu daftar terbuka.',
          'Other headings stay in view while one group is expanded.',
        ),
        t(
          'Tombol induk membuka rangkuman. Panah di sampingnya hanya mengubah daftar tujuan.',
          'The parent opens an overview. The adjacent toggle only changes which stops are listed.',
        ),
      ][n],
      [
        t(
          'Saat kembali, kembalikan fokus ke pemicu yang membuka submenu.',
          'Restore focus to the original trigger on return.',
        ),
        t(
          'Tutup kelompok lain hanya jika pengguna tidak perlu membandingkan isinya.',
          'Collapse other groups only when readers do not need to compare them.',
        ),
        t(
          'Pisahkan target sentuh induk dan panah agar satu ketukan punya satu hasil.',
          'Give the parent and chevron separate touch targets so a tap has one result.',
        ),
      ][n],
      t('Untuk daftar pendek, tampilkan semua tujuan.', 'Show all stops when the list is short.'),
    )
  }
  if (split)
    return draw(
      place(0) + '<strong>Atlas</strong>' + place(2),
      `.surface{grid-template-columns:1fr;gap:8px}
      nav{grid-template-columns:1fr auto 1fr;align-items:center;text-align:center}
      nav button{padding-inline:.6rem}
      nav button:first-child{justify-self:start}
      nav button:last-child{justify-self:end}
      strong{font-size:clamp(1.05rem,5vw,1.55rem);letter-spacing:-.05em}
      .scene{height:clamp(110px,32vw,142px)}
      `,
      '',
      t(
        'Pilih Puncak atau Pantai di sisi kiri dan kanan Atlas.',
        'Choose Peak or Coast on either side of Atlas.',
      ),
      t(
        'Dua tujuan tetap seimbang saat judul berada di tengah.',
        'The center title leaves equal room for two destinations.',
      ),
      t(
        'Judul panjang bisa menyisakan ruang terlalu sempit untuk navigasi.',
        'A long title leaves little room for navigation.',
      ),
      t(
        'Letakkan judul di atas daftar jika label panjang.',
        'Place the title above the list for longer labels.',
      ),
    )
  if (n === 4)
    return draw(
      destinations.map((i) => place(i, true)).join(''),
      `nav{height:142px;overflow-y:auto;scrollbar-width:thin;overscroll-behavior:contain;scroll-padding:4px;padding:3px;border-block:1px solid var(--line)}
      nav{width:fit-content}nav button{width:46px}nav span{display:none}`,
      `const stops=[...menu.querySelectorAll('button')]
      menu.addEventListener('keydown',event=>{
       const index=stops.indexOf(event.target)
       if(index<0)return
       const next={Home:0,End:stops.length-1,ArrowUp:Math.max(0,index-1),ArrowDown:Math.min(stops.length-1,index+1)}[event.key]
       if(!Number.isInteger(next))return
       event.preventDefault()
       stops[next].focus({preventScroll:true})
       stops[next].scrollIntoView({block:'nearest'})
      })`,
      t(
        'Gulir kolom ikon atau tekan panah atas dan bawah. Pilih ikon untuk mengganti foto.',
        'Scroll the icon rail or use Up and Down. Choose an icon to switch photos.',
      ),
      t(
        'Daftar tujuan bisa digulir tanpa menggeser isi halaman.',
        'The destinations scroll independently of the content.',
      ),
      t(
        'Setiap ikon perlu nama, fokus yang terlihat dan penanda tujuan aktif.',
        'Give every icon a name, a visible focus ring and a current location indicator.',
      ),
      t('Tampilkan label jika arti ikon belum dikenal.', 'Show labels when the icons are unfamiliar.'),
    )
  if (n === 5) {
    const action = t('Tampilkan nama', 'Show labels')
    return draw(
      `<button id="labels" aria-controls="rail" aria-expanded="false" aria-label="${action}">${icon('panel')}<span>${t('Tutup', 'Close')}</span></button>
      <div id="rail">${destinations.map((i) => place(i, true)).join('')}</div>`,
      `nav{width:46px}nav span{display:none}
      nav.wide{width:clamp(6.75rem,30vw,8rem)}
      nav.wide span{display:block;white-space:nowrap}
      nav button{overflow:hidden}
      nav.wide button{justify-content:flex-start}
      #labels{background:var(--canvas);color:var(--accent)}
      @media(prefers-reduced-motion:no-preference){nav{transition:width .2s var(--ease-out)}}`,
      `const labels=document.querySelector('#labels')
      labels.addEventListener('click',()=>{
       const expanded=menu.classList.toggle('wide')
       labels.setAttribute('aria-expanded',String(expanded))
       labels.setAttribute('aria-label',expanded?'${t('Tutup label', 'Close labels')}':'${action}')
      })`,
      t(
        'Tekan ikon panel untuk melihat nama tempat, lalu pilih tujuan dan tutup label.',
        'Use the panel icon to show place names. Pick a stop and collapse the labels.',
      ),
      t(
        'Label membantu pengguna mengenali ikon tanpa kehilangan pilihan.',
        'Labels explain the icons while preserving the current choice.',
      ),
      t(
        'Jangan hilangkan nama aksesibel saat teks disembunyikan.',
        'Keep accessible names when hiding text.',
      ),
      t('Gunakan daftar biasa jika masih ada cukup ruang.', 'Use a full list when space permits.'),
    )
  }
  const drawer = t('Menu tujuan', 'Destinations menu')
  const pin = t('Sematkan', 'Pin')
  return draw(
    `<button id="drawer" aria-label="${drawer}" aria-controls="places" aria-expanded="true">${icon('panel')}Menu</button>
    <div id="places"><button id="pin" aria-pressed="false">${icon('pin')}${pin}</button>${destinations.map((i) => place(i)).join('')}</div>`,
    `nav{width:clamp(6.875rem,34vw,8.375rem)}
    #drawer{background:var(--canvas)}
    #pin{font-size:.82rem}
    #pin[aria-pressed=false] svg{transform:rotate(40deg)}
    @media(prefers-reduced-motion:no-preference){#pin svg{transition:transform .2s var(--ease-out)}}`,
    `const panel=document.querySelector('#drawer')
    const pin=document.querySelector('#pin')
    const places=document.querySelector('#places')
    function toggle(open){
     places.hidden=!open
     panel.setAttribute('aria-expanded',String(open))
     if(!open)panel.focus()
    }
    panel.addEventListener('click',()=>{
     if(!places.hidden)pin.setAttribute('aria-pressed','false')
     toggle(places.hidden)
    })
    pin.addEventListener('click',()=>pin.setAttribute('aria-pressed',String(pin.getAttribute('aria-pressed')!=='true')))
    places.addEventListener('click',event=>{
     if(event.target.closest('[data-place]')&&pin.getAttribute('aria-pressed')==='false')toggle(false)
    })`,
    t(
      'Sematkan menu dan pilih Kota. Lepas sematan lalu pilih Pantai.',
      'Pin the menu and choose City. Unpin it, then choose Coast.',
    ),
    t(
      'Menu yang disematkan tetap terbuka saat berpindah tujuan.',
      'A pinned menu stays open as the destination changes.',
    ),
    t(
      'Sediakan cara untuk menutup menu ketika layar sempit.',
      'Provide a way to collapse the menu on narrow screens.',
    ),
    t('Gunakan menu sementara untuk kunjungan singkat.', 'Use a temporary menu for short visits.'),
  )
}
