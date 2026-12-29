import { esc, slider, still } from './kit.mjs'
import { choice, choiceBase, sample, scale } from './choice.mjs'

// All values stay inside the isolated lesson. Use textContent for entered text.
function field(r, label, initial, example, config) {
  const { t } = r
  const {
    draw,
    task,
    reason,
    body = '',
    css = '',
    type = 'text',
    limit = 32,
    setup = '',
    follow = '',
  } = config
  const control =
    '<label class="choice">' +
    esc(label) +
    '<input id="entry" aria-describedby="feedback" autocomplete="off" spellcheck="false" type="' +
    type +
    '" value="' +
    esc(initial) +
    '" maxlength="' +
    limit +
    '" data-example="' +
    esc(example) +
    '"></label>'
  const html =
    '<div class="legend">' +
    esc(r.name) +
    '</div><section class="surface"><div class="sample">' +
    body +
    '<output id="feedback" for="entry"></output></div>' +
    control +
    follow +
    '</section>'
  const style =
    choiceBase +
    `.surface{gap:.8rem}.sample{min-height:6.4rem;overflow-wrap:anywhere}.sample .invalid{color:var(--red)}.sample .value{font-size:1.36rem;font-weight:750;line-height:1.24;letter-spacing:-.02em}.sample .value:empty{display:none}.choice input{min-height:44px;min-width:0}.choice input[aria-invalid=true]{border-color:var(--red)}.sample code{font-size:.92rem}.sample output{white-space:pre-line}.sample .scale{flex-wrap:nowrap}.sample .scale span{padding:.35rem;min-width:0}@media(max-width:28rem){.sample{min-height:4.9rem}.sample .value{font-size:1.12rem}.surface{gap:.6rem}.choice{font-size:.88rem}}`
  const script = `const input=document.querySelector('#entry')
const status=document.querySelector('#feedback')
const value=document.querySelector('.value')
function show(text,ok=true,headline=''){
 input.setAttribute('aria-invalid',String(!ok))
 status.classList.toggle('invalid',!ok)
 status.textContent=(ok?'':'! ')+text
 if(value)value.textContent=headline
}
${setup}
function update(){
 const v=input.value.trim()
 ${draw}
}
input.addEventListener('input',update)
update()`
  return {
    ...still(r, html, style + css),
    js: script,
    mode: 'interactive',
    trigger: 'input',
    simulation: true,
    task:
      task ||
      t(
        'Coba isi “' + example + '” lalu bandingkan hasilnya. Gunakan data latihan saja.',
        'Try “' + example + '” and compare the result. Use sample data only.',
      ),
    ...(reason ? { why: reason } : {}),
  }
}

const headline = '<div class="value"></div>'
const q = JSON.stringify

function formats(r) {
  const { t, n } = r
  const number = t('Angka', 'Number')
  if (n === 0)
    return field(r, t('IBAN contoh', 'Sample IBAN'), 'NO0000000000000', 'NO00 0000 00', {
      body: headline,
      limit: 44,
      draw: `const compact=v.toUpperCase().replaceAll(' ','')
 const valid=/^[A-Z]{2}[0-9]{2}[A-Z0-9]{11,30}$/.test(compact)
 const groups=compact.match(/.{1,4}/g)??[]
 show(valid?${q(t('Kelompok empat karakter', 'Groups of four characters'))}:${q(t('Periksa panjang dan awalan.', 'Check the length and prefix.'))},valid,groups.join(' '))`,
      reason: t(
        'Pengelompokan memudahkan penyalinan. Contoh ini hanya memeriksa format umum IBAN.',
        'Grouping helps when copying. This example checks only the general IBAN format.',
      ),
      css: '.sample .value{font-variant-numeric:tabular-nums;font-size:1.1rem}',
    })
  if (n === 1)
    return field(r, t('Kode perutean AS', 'US routing number'), '021000021', '021000022', {
      body: headline,
      limit: 9,
      draw: `const digits=/^[0-9]{9}$/.test(v)
 const sum=digits?[...v].reduce((s,d,i)=>s+Number(d)*[3,7,1][i%3],0):0
 const ok=digits&&sum>0&&sum%10===0
 show(!digits?${q(t('Harus sembilan digit.', 'Enter nine digits.'))}:ok?${q(t('Digit pemeriksa sesuai', 'Check digit matches'))}:${q(t('Digit pemeriksa keliru', 'Check digit mismatch'))},ok,(v.match(/.{1,3}/g)??[]).join(' '))`,
      reason: t(
        'Digit pemeriksa dapat menandai salah ketik. Contoh ini tidak memeriksa apakah bank terdaftar.',
        'The check digit can catch typos. It does not establish that a bank is registered.',
      ),
    })
  if (n === 2 || n === 3) {
    const tax = n === 2
    const entries = tax ? ['Indonesia', 'US'] : ['Indonesia', 'Japan']
    const lengths = tax ? [16, 9] : [5, 7]
    const initial = tax ? '0000000000000000' : '40123'
    return field(
      r,
      tax ? t('ID pajak rekaan', 'Sample tax ID') : t('Kode pos', 'Postal code'),
      initial,
      tax ? '000000000' : '1000001',
      {
        body: headline,
        limit: 16,
        follow:
          '<label class="choice">' +
          t('Wilayah', 'Region') +
          '<select>' +
          entries.map((s) => '<option>' + s + '</option>').join('') +
          '</select></label>',
        setup: `const region=document.querySelector('select')
region.addEventListener('change',update)`,
        draw: `const length=${q(lengths)}[region.selectedIndex]
 const valid=/^[0-9]+$/.test(v)&&v.length===length
 show(region.value+' · '+length+${q(t(' digit', ' digits'))},valid,v.length+' / '+length)`,
        task: t(
          'Ganti wilayah lalu sesuaikan jumlah digit contoh. Jangan masukkan nomor pribadi.',
          'Change region and adjust the digit count. Do not enter personal numbers.',
        ),
        reason: t(
          'Panjang isian contoh mengikuti pilihan wilayah. Periksa aturan setempat sebelum menerapkannya.',
          'The sample length follows the region. Check local rules before using this pattern.',
        ),
        css: '.surface{gap:.5rem}.sample{min-height:3.75rem;padding:.5rem;gap:.24rem}.choice{gap:.2rem}',
      },
    )
  }
  if (n === 4)
    return field(r, t('Nomor kendaraan contoh', 'Sample license plate'), 'B1234UI', 'D 80 ABC', {
      body: headline,
      limit: 11,
      css: '.sample .value{padding:.6rem .85rem;text-align:center;background:var(--paper);color:var(--accent-hover);border:2px solid var(--contour-edge);border-radius:.75rem;letter-spacing:.1em;justify-self:center}',
      draw: `const parts=/^([A-Z]{1,2})\\s*([0-9]{1,4})\\s*([A-Z]{1,3})$/.exec(v.toUpperCase())
 show(parts?${q(t('Wilayah · angka · seri', 'Region · number · series'))}:${q(t('Contoh B 1234 UI', 'Example B 1234 UI'))},!!parts,parts?parts.slice(1).join(' '):'')`,
    })
  if (n === 5)
    return field(
      r,
      t('Panjang × lebar × tinggi (cm)', 'Length × width × height (cm)'),
      '30x20x10',
      '15 x 15 x 24',
      {
        body: '<div class="parcel" aria-hidden="true"><i></i></div>',
        css: '.parcel{display:grid;place-items:center;height:4.7rem}.parcel i{background:var(--accent);border:1px solid var(--ink);border-radius:4px}',
        draw: `const sizes=v.toLowerCase().split(/[x×]/).map(Number)
 const valid=sizes.length===3&&sizes.every(x=>Number.isInteger(x)&&x>=1&&x<=100)
 const box=document.querySelector('.parcel i')
 box.hidden=!valid
 if(valid){
  const [w,d,h]=sizes
  const unit=56/Math.max(...sizes)
  box.style.width=unit*w+'px'
  box.style.height=unit*h+'px'
  box.style.boxShadow=(d*unit*.3)+'px '+(-d*unit*.15)+'px var(--line)'
 }
 show(valid?sizes.join(' × ')+' cm · '+sizes.reduce((a,b)=>a*b,1)+' cm³':${q(t('Masukkan tiga ukuran 1–100 cm.', 'Enter three sizes from 1 to 100 cm.'))},valid)`,
      },
    )
  if (n === 6)
    return field(r, t('Berat (kg)', 'Weight (kg)'), '2.5', '0.75', {
      body: headline,
      limit: 10,
      draw: `const kg=Number(v.replace(',','.'))
 const valid=/^[0-9]+([.,][0-9]{1,3})?$/.test(v)&&kg>0
 show(valid?kg+' kg':${q(t('Gunakan kg, maksimal tiga desimal.', 'Use kg, up to three decimals.'))},valid,valid?Math.round(kg*1000)+' g':'')`,
    })
  if (n === 7)
    return field(r, t('Pecahan contoh', 'Sample fraction'), '1/4', '3/5', {
      body: '<div class="fraction" aria-hidden="true"></div>',
      css: '.fraction{margin:auto;aspect-ratio:1;width:4.2rem;border-radius:50%;background:conic-gradient(var(--accent) var(--slice),var(--line) 0)}',
      draw: `const match=/^([0-9]{1,3})\\/([1-9][0-9]{0,2})$/.exec(v)
 const ok=match&&Number(match[1])<=Number(match[2])
 const fraction=ok?Math.round(1000*match[1]/match[2])/10:0
 document.querySelector('.fraction').style.setProperty('--slice',fraction+'%')
 show(ok?v+' = '+fraction+'%':${q(t('Pilih pecahan dari 0 sampai 1, misalnya 1/2.', 'Choose a fraction from 0 to 1 such as 1/2.'))},!!ok)`,
    })
  if (n === 8)
    return field(r, t('Rasio lebar dan tinggi', 'Width to height ratio'), '16:9', '4:3', {
      body: '<div class="ratio" aria-hidden="true"></div>',
      css: '.ratio[hidden]{display:none}.ratio{display:grid;place-items:center;margin:auto;background:var(--accent);color:white;border-radius:6px;font-size:.84rem;font-weight:750}',
      draw: `const match=/^([1-9][0-9]{0,2}):([1-9][0-9]{0,2})$/.exec(v)
 const frame=document.querySelector('.ratio')
 frame.hidden=!match
 if(match){
  const unit=Math.min(148/match[1],68/match[2])
  frame.style.width=unit*match[1]+'px'
  frame.style.height=unit*match[2]+'px'
 }
 show(match?'960 × '+Math.round(960*match[2]/match[1])+' px':${q(t('Gunakan dua angka positif seperti 3:2.', 'Use two positive values such as 3:2.'))},!!match)`,
    })
  return field(r, t('Notasi ilmiah', 'Scientific notation'), '3.2e5', '1.75e-3', {
    body: headline,
    limit: 16,
    draw: `const parts=/^(-?\\d+(?:\\.\\d+)?)e([+-]?\\d{1,2})$/i.exec(v)
 show(parts?parts[1]+' × 10^'+parts[2]:${q(number + ' · 3.2e5')},!!parts,parts?String(Number(v)):'')`,
  })
}

function profile(r) {
  const { n, t } = r
  if (n === 0)
    return field(r, t('Nama panggilan', 'Preferred name'), 'Nara', 'Ara', {
      body: headline,
      draw: `show(${q(t('Nama lengkap tetap Nara Dewi', 'Full name stays Nara Dewi'))},true,${q(t('Halo, ', 'Hello, '))}+(v||'Nara Dewi')+'!')`,
      task: t(
        'Ganti nama panggilan lalu kosongkan. Perhatikan nama di sapaan.',
        'Change the preferred name, then clear it. Check the greeting.',
      ),
    })
  if (n === 1)
    return field(r, t('Nama lengkap', 'Full name'), 'Sari', 'Kirana', {
      body: headline,
      limit: 50,
      draw: `show(v?${q(t('Satu nama sudah cukup.', 'One name is enough.'))}:${q(t('Isi nama lengkap.', 'Enter your full name.'))},!!v,v)`,
      reason: t(
        'Satu kolom menerima nama sebagaimana ditulis pemiliknya, termasuk nama tanpa marga.',
        'A single field accepts names as written, including names without a family name.',
      ),
    })
  if (n === 2)
    return field(r, t('Cara membaca “Aditya”', 'Pronunciation of “Aditya”'), 'A-di-tya', 'Ah-dee-tya', {
      body: headline,
      limit: 32,
      draw: `const syllables=v.split('-').map(x=>x.trim()).filter(Boolean)
 show(syllables.length?'Aditya':${q(t('Pisahkan suku kata dengan tanda hubung.', 'Separate syllables with a hyphen.'))},!!syllables.length,syllables.join(' · '))`,
    })
  if (n === 3)
    return field(r, t('Nomor unit', 'Unit number'), '4B', '6D', {
      body: scale(['A', 'B', 'C', 'D'], -1),
      css: '.scale span{min-height:3rem}.scale .mark{text-decoration:underline;text-underline-offset:.24em}',
      draw: `const unit=/^([1-9][0-9]?)([A-D])$/.exec(v.toUpperCase())
 document.querySelectorAll('.scale span').forEach(el=>{
   el.textContent=(unit?unit[1]:'')+el.textContent.slice(-1)
   el.classList.toggle('mark',!!unit&&el.textContent.endsWith(unit[2]))
 })
 show(unit?${q(t('Lantai ', 'Floor '))}+unit[1]+' · '+unit[0]:${q(t('Lantai 1–99, unit A–D.', 'Floor 1–99, unit A–D.'))},!!unit)`,
    })
  if (n === 4)
    return choice(
      r,
      t('Tujuan', 'Destination'),
      ['Indonesia', t('Jepang', 'Japan'), t('Amerika Serikat', 'United States')],
      (_, i) =>
        sample(
          '<div class="address">' +
            [
              'Jl. Merpati 12<br>Bandung, Jawa Barat 40123',
              '〒100-0001<br>東京都千代田区千代田 1-2-3',
              '12 Maple St<br>Portland, OR 97205',
            ][i] +
            '</div>',
          [
            t('Jalan, kota, provinsi, kode pos', 'Street, city, province, postcode'),
            t('Kode pos, prefektur, kota, blok', 'Postcode, prefecture, city, block'),
            t('Jalan, kota, negara bagian, kode pos', 'Street, city, state, ZIP code'),
          ][i],
        ),
      {
        css: '.address{line-height:1.5;font-weight:700;border-inline-start:3px solid var(--accent);padding-inline-start:.7rem}',
        simulation: true,
      },
    )
  if (n === 5)
    return choice(
      r,
      t('Alamat pengiriman', 'Shipping address'),
      [t('Asli', 'Original'), t('Saran', 'Suggested')],
      (name, i) =>
        sample(
          '<strong>' + ['Jln. Melati 8, Bdg', 'Jl. Melati 8, Bandung 40123'][i] + '</strong>',
          name +
            ' · ' +
            [t('Tanpa kode pos', 'Missing postal code'), t('Kode pos ditambahkan', 'Postal code added')][
              i
            ],
        ),
      {
        buttons: true,
        simulation: true,
        why: t(
          'Tawarkan perbaikan tanpa menimpa alamat asli. Kedua alamat hanya contoh.',
          'Offer a correction without overwriting the original. Both addresses are samples.',
        ),
      },
    )
  if (n === 6) {
    const html =
      '<div class="legend">' +
      esc(r.name) +
      '</div><section class="surface"><div class="map" aria-hidden="true"><div class="streets"></div><i></i></div><div class="legend"><span>' +
      t('Lobi A', 'Lobby A') +
      '</span><span>' +
      t('Lobi B', 'Lobby B') +
      '</span></div></section>'
    const css =
      '.map{position:relative;isolation:isolate;overflow:hidden;border-radius:var(--field);height:clamp(6rem,28vh,8.5rem);margin-bottom:.5rem;background:var(--canvas)}.streets{position:absolute;inset:-60%;transform:rotate(-18deg);background:repeating-linear-gradient(90deg,transparent 0 68px,var(--paper) 68px 80px),repeating-linear-gradient(0deg,var(--line) 0 48px,var(--paper) 48px 60px)}.map:before{content:"";position:absolute;z-index:1;left:8%;right:8%;top:60%;border-top:3px dashed var(--ink)}.map i{position:absolute;z-index:2;top:60%;width:2rem;height:2rem;background:var(--accent);border:3px solid var(--paper);outline:2px solid var(--accent);border-radius:50% 50% 0;transform:translate(-50%,-117%) rotate(45deg)}.map i:after{content:"";position:absolute;inset:31%;background:var(--paper);border-radius:50%}'
    const script = `function paint(p){
  document.querySelector('.map i').style.left=(8+84*p)+'%'
  value.textContent=Math.round(50*p)+' m'
  control.setAttribute('aria-valuetext',value.textContent)
 }`
    return {
      ...slider(r, html, css, script, t('Jarak dari lobi A', 'Distance from lobby A'), 10, [], 50),
      simulation: true,
    }
  }
  if (n === 7)
    return field(
      r,
      t('Pesan untuk kurir', 'Note for the courier'),
      t('Titip di lobi A', 'Leave at lobby A'),
      t('Gunakan pintu samping', 'Use the side entrance'),
      {
        body: headline,
        limit: 64,
        css: '.sample .value{font-size:1rem;font-weight:650}',
        draw: `show(v.length+' / 64',true,v||${q(t('Tanpa catatan', 'No instructions'))})`,
      },
    )
  return choice(
    r,
    t('Balas lewat', 'Reply by'),
    ['Email', 'SMS', t('Telepon', 'Phone')],
    (name, i) => sample('<strong>' + name + '</strong>', i ? '•••• 1234' : 'n•••@example.test'),
    { buttons: true, simulation: true },
  )
}

function validation(r) {
  const { n, t } = r
  if (n === 0)
    return field(r, t('Nama pengguna', 'Username'), 'atlas', 'atlas_8', {
      limit: 18,
      body: headline,
      draw: `const valid=/^[a-z0-9_]{3,18}$/i.test(v)
 const used=['atlas','admin','studio'].includes(v.toLowerCase())
 show(!valid?${q(t('3–18 huruf Latin, angka, atau garis bawah.', '3–18 Latin letters, numbers or underscores.'))}:used?${q(t('Nama sudah digunakan', 'Username taken'))}:${q(t('Nama tersedia', 'Username available'))},valid&&!used,valid?'@'+v:'')`,
      reason: t(
        'Pemeriksaan lokal memakai tiga nama contoh. Ketersediaan sebenarnya harus dikonfirmasi saat menyimpan.',
        'This local check uses three sample names. Confirm actual availability when saving.',
      ),
    })
  if (n === 2)
    return field(r, t('Coba ketik', 'Try typing'), 'Atlas', 'ATLAS', {
      follow:
        '<button type="button" aria-pressed="false" id="go">' +
        t('Simulasi Caps Lock', 'Simulate Caps Lock') +
        '</button>',
      body: headline,
      css: '.sample{min-height:4.5rem;gap:.3rem}#go{min-height:44px;font-size:.94rem;transition-property:box-shadow}#go[aria-pressed=true]{color:white;background:var(--accent)}',
      setup: `const button=document.querySelector('#go')
let detected=false
const read=event=>{
 detected=event.getModifierState('CapsLock')
 update()
}
input.addEventListener('keydown',read)
input.addEventListener('keyup',read)
input.addEventListener('blur',()=>{detected=false;update()})
button.addEventListener('click',()=>{
 button.setAttribute('aria-pressed',String(button.getAttribute('aria-pressed')!=='true'))
 update()
})`,
      draw: `const active=detected||button.getAttribute('aria-pressed')==='true'
 show(active?${q(t('Caps Lock aktif', 'Caps Lock is on'))}:${q(t('Caps Lock mati', 'Caps Lock is off'))},true,active?'ABC':'Abc')`,
      task: t(
        'Ketik dengan Caps Lock atau tekan tombol simulasi. Perhatikan peringatan.',
        'Type with Caps Lock on or press the simulation button. Check the warning.',
      ),
    })
  if (n === 3)
    return field(r, t('Ulangi teks contoh', 'Repeat the sample text'), 'Atlas-3', 'Atlas-7', {
      limit: 18,
      body:
        '<span>' +
        t('Contoh', 'Sample') +
        ' <code>Atlas-7</code></span>' +
        scale(['A', 't', 'l', 'a', 's', '-', '7'], -1),
      draw: `const text='Atlas-7'
 const same=input.value===text
 document.querySelectorAll('.scale span').forEach((el,i)=>el.classList.toggle('mark',input.value[i]===text[i]))
 show(same?${q(t('Keduanya cocok', 'Both match'))}:${q(t('Teks belum sama', 'Text does not match'))},same)`,
      task: t(
        'Salin Atlas-7. Jangan gunakan kata sandi asli.',
        'Copy Atlas-7. Do not use a real password.',
      ),
      reason: t(
        'Perbandingan ini menampilkan teks latihan. Gunakan kolom sandi tersamar dan pesan umum untuk data asli.',
        'This comparison displays practice text. Use masked password fields and generic feedback for real data.',
      ),
    })
  if (n === 4)
    return field(r, t('Tanggal lahir rekaan', 'Sample date of birth'), '2008-05-19', '2008-05-18', {
      type: 'date',
      body: headline,
      draw: `const date=input.valueAsDate
 const year=date?.getUTCFullYear()
 const age=date?2026-year-Number(v.slice(5)>'05-18'):0
 const valid=date&&year>=1900&&age>=0
 show(!valid?${q(t('Pilih tanggal yang valid.', 'Choose a valid date.'))}:${q(t('Minimal 18 tahun pada 18 Mei 2026', 'Age 18 or older on May 18, 2026'))},!!valid&&age>=18,valid?age+${q(t(' tahun', ' years'))}:'')`,
      task: t(
        'Bandingkan 18 dan 19 Mei 2008, tepat di batas ulang tahun.',
        'Compare May 18 and 19, 2008, on either side of the birthday cutoff.',
      ),
    })
  if (n === 5)
    return field(r, t('Tanggal selesai', 'End date'), '2026-05-17', '2026-05-22', {
      type: 'date',
      body: '<b>' + t('Mulai 18 Mei 2026', 'Start May 18, 2026') + '</b>',
      draw: `const days=(input.valueAsNumber-Date.UTC(2026,4,18))/86400000
 const valid=days>=0
 show(valid?days+${q(t(' hari setelah mulai', ' days after start'))}:${q(t('Pilih tanggal mulai atau setelahnya.', 'Choose the start date or a later day.'))},valid)`,
      task: t(
        'Pilih tanggal akhir sebelum dan sesudah 18 Mei 2026.',
        'Choose dates before and after May 18, 2026.',
      ),
    })
  if (n === 7)
    return field(r, t('Kode baris ketiga', 'Third row code'), 'B12', 'C04', {
      body: scale(['A02', 'B12', 'B12'], -1),
      limit: 3,
      draw: `const code=v.toUpperCase()
 const index=['A02','B12'].indexOf(code)
 const valid=/^[A-Z][0-9]{2}$/.test(code)
 document.querySelectorAll('.scale span').forEach((el,i)=>{
  if(i===2)el.textContent=code||'…'
  el.classList.toggle('mark',index!==-1&&(index===i||i===2))
 })
 show(!valid?${q(t('Gunakan satu huruf dan dua angka.', 'Use a letter and two digits.'))}:index<0?${q(t('Semua kode berbeda', 'Codes are unique'))}:${q(t('Sama dengan baris ', 'Matches row '))}+(index+1),valid&&index<0)`,
    })
  if (n === 8)
    return field(r, t('Alokasi kedua (%)', 'Second allocation (%)'), '25', '40', {
      limit: 3,
      body:
        '<b>' +
        t('Alokasi pertama 60%', 'First allocation 60%') +
        '</b><div class="quota" aria-hidden="true"></div>',
      css: '.quota{height:1.2rem;border-radius:.45rem;background:linear-gradient(to right,var(--ink) 60%,var(--accent) 60% var(--used),var(--line) var(--used))}',
      draw: `const ok=/^[0-9]{1,3}$/.test(v)&&Number(v)<=100
 const total=60+(ok?Number(v):0)
 const extra=total-100
 document.querySelector('.quota').style.setProperty('--used',total+'%')
 show(!ok?${q(t('Masukkan 0 sampai 100.', 'Enter 0 to 100.'))}:total+'% · '+(extra===0?${q(t('Pas', 'Complete'))}:extra>0?${q(t('Lebih ', 'Over by '))}+extra+'%':${q(t('Kurang ', 'Short by '))}+(-extra)+'%'),ok&&!extra)`,
    })
  return field(r, t('Lebar × tinggi (px)', 'Width × height (px)'), '800x720', '1280x960', {
    body: '<div class="image-size" aria-hidden="true"></div>',
    limit: 12,
    css: '.image-size{margin-inline:auto;max-width:100%;border-radius:.35rem;background:var(--accent)}.image-size.fail{background:var(--red)}',
    draw: `const size=/^([1-9][0-9]{0,4})\\s*[x×]\\s*([1-9][0-9]{0,4})$/i.exec(v)
 const image=document.querySelector('.image-size')
 image.hidden=!size
 const ok=!!size&&size[1]>=1024&&size[2]>=720
 image.classList.toggle('fail',!ok)
 if(size){
  const unit=Math.min(134/size[1],70/size[2])
  image.style.width=Math.max(size[1]*unit,1)+'px'
  image.style.height=Math.max(size[2]*unit,1)+'px'
 }
 show(ok?${q(t('Ukuran memenuhi syarat', 'Dimensions accepted'))}:${q(t('Minimal 1024 × 720 px.', 'At least 1024 × 720 px.'))},ok)`,
    reason: t(
      'Uji batas lebar dan tinggi tanpa mengunggah gambar. Periksa ulang berkas di server saat digunakan.',
      'Try both dimension limits without an upload. Verify actual files on the server when implementing.',
    ),
  })
}

export function formInputs(r) {
  if (r.g === 0) return formats(r)
  if (r.g === 2) return profile(r)
  return validation(r)
}
