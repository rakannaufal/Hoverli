import { choice } from './choice.mjs'
import { esc, toggle } from './kit.mjs'

const photoCSS = `
.feature{display:grid;grid-template-columns:minmax(86px,35%) 1fr;gap:1rem;align-items:center}
.feature img{width:100%;display:block;object-fit:cover;height:146px;border-radius:10px}
.feature>div{display:grid;gap:.55rem;min-width:0}
.feature b,.feature span,.feature time{display:block}
.feature b{font-size:1.24rem;line-height:1.25;letter-spacing:-.02em}
.feature span,.feature time{font-size:.94rem}
.feature span{color:var(--muted)}
.feature output{font-weight:700;line-height:1.4}
@media(max-height:380px),(max-width:340px){.subject{gap:.55rem;margin-block:.55rem}.surface{padding:.75rem;gap:.6rem}.feature{gap:.7rem}.feature img{height:120px}.feature b{font-size:1rem}}
`
const photo = (src) => '<img src="' + src + '.webp" alt="">'
const panel = (file, title, info, result) =>
  '<div class="feature">' +
  photo(file) +
  '<div><b>' +
  esc(title) +
  '</b><span>' +
  esc(info) +
  '</span><output>' +
  esc(result) +
  '</output></div></div>'

export function photoPage(r) {
  const { t, id, name } = r
  const head = '<div class="legend">' + esc(name) + '</div>'
  const example = (label, rows, why) =>
    choice(
      r,
      label,
      rows.map(([title]) => title),
      (_, i) => panel(...rows[i].slice(1)),
      {
        buttons: true,
        css: photoCSS,
        simulation: true,
        why,
        assets: [...new Set(rows.map(([, src]) => src + '.webp'))],
      },
    )
  if (id === 'g310a') {
    const label = t('Tanggal tiba', 'Arrival date')
    return {
      ...toggle(
        r,
        head +
          '<section class="surface"><div class="feature">' +
          photo('ridge') +
          '<div><b>Atlas Lodge</b><span>' +
          t('2 tamu · Lembang', '2 guests · Lembang') +
          '</span></div></div><label>' +
          label +
          '<input id="arrival" type="date" value="2027-06-18" required></label><output for="arrival" hidden></output></section>',
        photoCSS +
          '.surface{display:grid;gap:.65rem}.feature img{height:92px}label{display:flex;align-items:center;flex-wrap:wrap;gap:.4rem;font-weight:650}input{min-width:0;flex:1 1 9rem;width:100%;padding:.45rem;border-radius:10px;border:1px solid var(--field-line);background:white;color:var(--ink)}.active label{display:none}',
        t('Periksa tanggal', 'Check date'),
        t('Ganti tanggal', 'Change date'),
        `const result=document.querySelector("output")
 const field=document.querySelector('input')
 result.hidden=!active
 if(!active){field.focus();return}
 result.textContent=field.value?new Intl.DateTimeFormat('${t('id-ID', 'en-GB')}',{dateStyle:'long',timeZone:'UTC'}).format(field.valueAsDate)+" · 2 ${t('tamu', 'guests')}":"${t('Pilih tanggal tiba', 'Choose an arrival date')}"`,
        ['ridge.webp'],
      ),
      simulation: true,
      why: t(
        'Periksa tanggal dan jumlah tamu sebelum meninggalkan pembuka. Contoh ini tidak melakukan pemesanan.',
        'Review date and party size in the opening section. This example does not make reservations.',
      ),
    }
  }
  if (id === 'g311a')
    return example(
      t('Jam sesi', 'Session time'),
      [
        ['09.00', 'ridge', 'Studio 4', '09.00 WIB', t('Penuh', 'Full')],
        ['11.00', 'ridge', 'Studio 4', '11.00 WIB', t('2 dari 4 tersisa', '2 of 4 left')],
        ['13.00', 'ridge', 'Studio 4', '13.00 WIB', t('1 dari 4 tersisa', '1 of 4 left')],
      ],
      t(
        'Sisa tempat mengikuti jam yang dipilih. Angka di sini merupakan data contoh.',
        'Remaining places follow the selected time. These are sample capacities.',
      ),
    )
  if (id === 'g314a')
    return {
      ...choice(
        r,
        t('Cari berdasarkan area', 'Search by area'),
        ['Bandung', 'Bali', 'Bogor'],
        (location, i) =>
          panel(
            ['ridge', 'coast', 'valley'][i],
            location,
            ['Cihampelas', 'Sanur', 'Sentul'][i],
            ['4 km', '2 km', '6 km'][i],
          ),
        {
          css: photoCSS,
          assets: ['ridge.webp', 'coast.webp', 'valley.webp'],
          simulation: true,
          why: t(
            'Pilih area untuk melihat lokasi terdekat dari daftar lokal tanpa meminta izin GPS.',
            'Choose an area to see nearby results from a local list without requesting GPS access.',
          ),
        },
      ),
    }
  if (id === 'g315a')
    return example(
      t('Perangkat', 'Device'),
      [
        ['macOS', 'coast', 'Atlas · Mac', 'ARM64', 'DMG · 34 MB'],
        ['Windows', 'coast', 'Atlas · PC', 'x64', 'ZIP · 41 MB'],
        ['Linux', 'coast', 'Atlas · Linux', 'x64', 'DEB · 38 MB'],
      ],
      t(
        'Sistem operasi menentukan paket yang ditampilkan. Tidak ada unduhan perangkat lunak sungguhan.',
        'The operating system determines the sample package. No real software is downloaded.',
      ),
    )
  if (id === 'g316a')
    return example(
      t('Bandingkan kondisi', 'Compare conditions'),
      [
        ['2024', 'district-past', t('Sebelum', 'Before'), t('Ruang kota', 'City block'), '2024'],
        ['2026', 'district', t('Sesudah', 'After'), t('Ruang kota', 'City block'), '2026'],
      ],
      t(
        'Dua tampilan memakai sudut yang sama supaya perubahan di area kota terlihat jelas.',
        'Both illustrations use the same viewpoint to reveal how the block changed.',
      ),
    )
  if (id === 'g317a') {
    const countdown = toggle(
      r,
      head +
        '<section class="surface">' +
        panel('valley', 'Design Talks', '11.00 WIB', '03:00:00') +
        '</section>',
      photoCSS +
        '.feature output{font-size:1.4rem;font-variant-numeric:tabular-nums}.active output{border-bottom:3px solid var(--accent)}',
      t('Mulai hitung mundur', 'Start countdown'),
      t('Atur ulang', 'Reset'),
      `clearInterval(timer)
 const end=Date.now()+10800000
 function tick(){
  const seconds=active?Math.max(0,Math.ceil((end-Date.now())/1000)):10800
  document.querySelector("output").textContent=[Math.floor(seconds/3600),Math.floor(seconds%3600/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(":")
  if(!seconds)clearInterval(timer)
 }
 tick()
 if(active)timer=setInterval(tick,1000)`,
      ['valley.webp'],
    )
    countdown.js = "let timer;addEventListener('pagehide',()=>clearInterval(timer));\n" + countdown.js
    return {
      ...countdown,
      simulation: true,
      why: t(
        'Waktu tersisa dihitung dari batas tiga jam setelah tombol ditekan.',
        'Remaining time is calculated from a deadline three hours after pressing the button.',
      ),
    }
  }
  if (id === 'g448a')
    return example(
      t('Cabang', 'Branch'),
      [
        ['Bandung', 'ridge', 'Bandung', 'Dago', '08.00 – 18.00'],
        ['Jakarta', 'district', 'Jakarta', 'Menteng', '09.00 – 20.00'],
      ],
      t(
        'Setiap cabang menampilkan lokasi dan jam operasionalnya sendiri.',
        'Each branch shows its own location and opening hours.',
      ),
    )
  if (id === 'g451a')
    return example(
      t('Unit', 'Unit'),
      [
        ['A1', 'district', 'Bandung', '1 ' + t('kamar', 'bedroom'), '42 m²'],
        ['B2', 'valley', 'Bogor', '2 ' + t('kamar', 'bedrooms'), '64 m²'],
      ],
      t(
        'Bandingkan luas dan jumlah kamar dengan posisi informasi yang tetap.',
        'Compare area and bedrooms with details in consistent positions.',
      ),
    )
  return example(
    'RSVP',
    [
      [t('Sendiri', 'Just me'), 'valley', 'Ayu & Nara', '19 Jun · Bali', t('1 tamu', '1 guest')],
      [t('Berdua', 'Two of us'), 'valley', 'Ayu & Nara', '19 Jun · Bali', t('2 tamu', '2 guests')],
    ],
    t(
      'Jumlah tamu bisa dikonfirmasi di undangan tanpa mengirim data dalam simulasi ini.',
      'Preview attendance directly on the invitation. This simulation sends no information.',
    ),
  )
}
