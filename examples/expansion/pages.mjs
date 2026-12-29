import { photoPage } from './photo-pages.mjs'
import { esc, pick, still, toggle, slider } from './kit.mjs'
import { layout } from './print.mjs'

const sections = [
  '',
  'Check-in · 18 Jun, 2|Studio 4 · 09.00,11.00|Rp49.000,1|Ayu,Studio 12 · 3D|Bandung,Cihampelas|macOS · ARM,Windows · x64|2024,2026|Design Talks,11.00 WIB',
  'Forma,Atlas,Kala,Aria|Ayu · Atlas,Bayu · Forma|Studio News · 18 Jun,Lab Notes · 16 Apr|2026 · Gold,2024 · Silver|TLS 1.3,2FA,ISO · PDF|99.95%,24/7|iOS · Q1,Web · Q2|18 Jun · DNS · 12 min,13 Mar · CDN · 4 min|2026 · PDF,2025 · PDF',
  'UI · Rp800.000,UX · Rp950.000|01 Design,02 HTML,03 QA|✓ SVG,✓ CSS,✓ PDF|Pro?,Rp49.000|UI · Rp950.000,Hosting · Rp50.000,Total · Rp1.000.000|Rp100.000,Rp145.000|01 Backup,02 Import,03 QA|CSV,JSON,SVG|Linux,macOS,Windows|Web ✓,Android ✓,iOS ✓',
  'Studio Atlas · 2019,Ayu + Nara|01 Fokus / Focus,02 Empati / Empathy|Bandung · Asia Afrika,Jakarta · Menteng|UI Designer · Bali,Developer · Bandung|CV,Interview,Offer|Laptop,Internet,Bonus|Ayu · UI,Bayu · UX|01 Privasi / Privacy,02 Respek / Respect|AM · 43,AD · 21,KH · 12|Silver · 10%,Gold · 15%',
  'Design Week,Bali · 19 Jun|UI Designer,Remote · Rp12.000.000|Mocha,Espresso · 15 ml,Milk · 120 ml|Motion 101,01 / 08 · 12 min|atlas/ui,TypeScript · MIT|Design Talks · 12,Ayu · 48 min|Studio 2,Bandung · 200 m²|Atlas.pdf,2 MB · 17 Jun|Studio 3,19 Jun · 13.00',
  '',
  '',
  '',
  'Atlas Weekly,studio@example.org|Studio Atlas,Bandung · hi@example.org|Studio,Design,FAQ,Support|Status,FAQ,PDF|Bandung,UTC+7|Indonesia,English|iOS,Android|Studio,Atlas · Bandung|WCAG 2.2 AA,hi@example.org|2026-06-18,08.25 WIB',
]
const sites = [
  'Ayu · UI,Atlas · 2025,Forma · 2026|Ayu W,UI Designer,Atlas · 2022–2026|@studio,Portfolio,Podcast,Email|Bandung,Motion Design,17 Jun|Studio,Editor · VS Code,Audio · USB|Design Talks,Jakarta · 19 Jun,PDF|Studio Atlas,Logo · SVG,Brand · PDF|Studio Reel,00.00 / 01.12|Studio · 2,Jul 2026,hi@example.org',
  'Atlas Beta,18 Jun 2027|Beta,studio@example.org|atlas/ui,MIT,npm i atlas|8 GB,Chrome 120+,1080p|Export PDF · 24,Export SVG · 19|Atlas v1,30 Nov 2026,v2',
  '2026 · 12,2025 · 18,2024 · 6|Motion,01 Timing,02 Easing|Web,HTML · 12,CSS · 32|Ayu · 4,Motion 101,Motion 102|Atlas Weekly,#012 · May,#013 · Jun|Studio Talks,S02 E05 · Ayu,S02 E04 · Ari|10.45 · QA,11.00 · Live|18/06 · 14.00,120 → 102|01 Editor,02 Review,03 Update',
  '1. npm ci,2. npm run dev|npm run dev,--host,--port|theme = light,locale = id||CSS?,1. cache,2. styles.css|CSS Grid,display: grid,gap: 1rem|Chrome ✓,Firefox ✓,Safari ✓|v1 → v2,30 Nov 2026',
  'Motion 101,Motion 102,Motion 103|01:24,02:42|8 × 7,56,54|UI.pdf,1.2 MB|UI · 40%,UX · 60%|Ayu · 82,Ari · 94|display: grid,grid-template-columns|18 Jun,20 Jun,24 Jun|ID 275,Atlas · 2026',
  '18+,21|Rp700.000,25%|Bandung,Jakarta|Atlas,2026-06-20|KTP,PDF|Studio 1,Studio 2|Bandung,−6.91 · 107.60|2025,2026',
  '',
  'Atlas · UI,Forma · UX|Atlas · UI,Bandung|Junior,Senior|HTML ✓,CSS ✓,SVG|Ayu,Designer|Ayu · 4,UI · CSS|19 Jun · 09.00,19 Jun · 14.00|Studio · QA,#284|Studio Atlas,Rp12.000.000',
  'Rp25.000,Rp50.000|Rp50.000,6×|Rp650.000,Rp1.000.000|Ayu · Rp50.000,Nara · Rp10.000|Ayu,Rp50.000|01 · 16 Jun,02 · 19 Jun|Bandung,Jakarta|08.00,11.00|Rp100.000,5 kg',
  'Mocha · 28K,Americano · 18K|Pasta · 35K,Lemon Tea · 15K|Bandung,Jakarta|Bandung · 5 km,Jakarta · 3 km|Hair Spa · 60 min,Blow · 30 min|Bandung · 42 m²,Rp500.000.000|A · 45 m²,B · 72 m²|Studio 3,120 m²|Ayu & Bayu,18 Jun 2027|Bali,Sanur · 06.15,Ubud · 14.00',
]
const finance = [
  '120000/k',
  'k*50000',
  '1000000-k*35000',
  'k*49000',
  'k*55000',
  'k*85000',
  '1000000-k*50000',
  '5000000*Math.pow(1.01,k)',
  '500000000*(.01/(1-Math.pow(1.01,-12*k)))',
  'k*16000',
]
function travelCard(r) {
  const { t } = r
  return {
    ...still(
      r,
      `<article class="ticket">
        <header><strong>${t('Kartu naik pesawat', 'Boarding pass')}</strong><span>${t('Contoh', 'Sample')}</span></header>
        <div class="route">
          <div><b>CGK</b>Jakarta</div>
          <svg viewBox="0 0 120 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M1 16H40M80 16H119" stroke-dasharray="4 5"/>
            <path d="M77 16Q76 13 73 13H65L55 2H51L56 13L48 14L43 10H41L43 16L41 22H43L48 18L56 19L51 30H55L65 19H73Q76 19 77 16" fill="currentColor" stroke="none"/>
          </svg>
          <div><b>DPS</b>Denpasar</div>
        </div>
        <dl>
          <div><dt>${t('Naik', 'Boarding')}</dt><dd>08.00</dd></div>
          <div><dt>${t('Gerbang', 'Gate')}</dt><dd>B4</dd></div>
          <div><dt>${t('Kursi', 'Seat')}</dt><dd>14A</dd></div>
        </dl>
      </article>`,
      `.ticket{background:white;border-radius:var(--radius);border:1px solid var(--line);overflow:hidden}
      header,.route,dl{display:flex;justify-content:space-between;align-items:center;gap:.6rem;padding:1rem clamp(.9rem,5vw,1.6rem);font-size:.88rem}
      header{flex-wrap:wrap;background:var(--second);color:var(--accent-hover)}
      header span{color:var(--accent);font-weight:650}
      .route{font-weight:600}
      .route svg{flex:1;min-width:18px;max-width:8rem;color:var(--accent)}
      .route b{display:block;line-height:1.2;font-size:clamp(1.8rem,9vw,2.65rem);letter-spacing:-.045em}
      .route div:last-child{text-align:right}
      dl{border-top:2px dashed var(--line);margin:0;flex-wrap:wrap}
      dd{color:var(--accent);margin:.15rem 0 0;font-size:1.25rem;font-weight:800}
      @media(max-width:23rem){.route{gap:.3rem}.route b{font-size:1.6rem}}
      @media(max-width:17rem){.route{display:grid}.route svg{display:none}.route div:last-child{text-align:left}}`,
    ),
    task: t(
      'Baca kode bandara, lalu cari gerbang dan nomor kursi di bawah garis sobek.',
      'Read the airport codes. Find the gate and seat below the tear line.',
    ),
    why: t(
      'Kode bandara yang besar memisahkan arah perjalanan dari data naik pesawat.',
      'Large airport codes separate the route from boarding details.',
    ),
    result: t(
      'Dari Jakarta ke Denpasar melalui gerbang B4, kursi 14A.',
      'Jakarta to Denpasar, gate B4, seat 14A.',
    ),
  }
}
function errorDirectory(r) {
  const { t } = r
  const errors = [
    [
      404,
      t('Halaman tidak ditemukan', 'Page not found'),
      t('Periksa alamat halaman.', 'Check the page address.'),
    ],
    [
      429,
      t('Terlalu banyak permintaan', 'Too many requests'),
      t('Tunggu sebelum mencoba lagi.', 'Wait before trying again.'),
    ],
    [
      503,
      t('Layanan belum tersedia', 'Service unavailable'),
      t('Coba lagi saat layanan pulih.', 'Try again when service resumes.'),
    ],
  ]
  return {
    ...still(
      r,
      `<dl class="surface">${errors
        .map(
          ([code, label, recovery]) =>
            `<div><dt><code>${code}</code> ${label}</dt><dd>${recovery}</dd></div>`,
        )
        .join('')}</dl>`,
      `dl,dd{margin:0}
      dl div{padding-left:3.6rem;position:relative}
      dl div+div{margin-top:.875rem;padding-top:.875rem;border-top:1px solid var(--line)}
      dt{font-size:1rem;font-weight:700;line-height:1.28}
      code{position:absolute;left:0;font-weight:800;color:var(--accent);font-size:1.2rem}
      dd{margin-top:.175rem;color:var(--muted);font-size:.9rem;line-height:1.4}
      @media(max-width:26rem){dl div{padding-left:3.1rem}dl div+div{margin-top:.6rem;padding-top:.6rem}}
      @media(max-width:17rem){dl div{padding-left:0}code{display:block;position:static}}`,
    ),
    task: t(
      'Temukan kode 429 lalu baca tindakan di bawahnya.',
      'Find status 429 and read the suggested action.',
    ),
    why: t(
      'Setiap kode berada di sebelah penyebab dan langkah pemulihannya.',
      'Each status code sits beside its meaning and a recovery step.',
    ),
    result: t('Untuk 429, tunggu sebelum mencoba lagi.', 'For 429, wait before retrying.'),
  }
}
export function pages(r) {
  const { chapter, g, n, t, name, type } = r
  if (r.id === 'g356a') return travelCard(r)
  if (r.id === 'd414a') return errorDirectory(r)
  const site = chapter === 23
  if (!site) {
    const block = layout(r)
    if (block) return block
  }
  const head = '<div class="legend">' + esc(name) + '<span>Atlas</span></div>'
  if (
    (site && g === 6) ||
    (!site && g === 3 && n === 5) ||
    (site && ((g === 5 && n === 1) || (g === 8 && [2, 8].includes(n)) || (g === 7 && n === 2)))
  ) {
    const cash = g === 6
    const formula = cash
      ? finance[n]
      : g === 3
        ? '(k*145000-100000)/1000'
        : g === 8 && n === 8
          ? 'k*5'
          : g === 8
            ? 'min(100,65+k*2)'
            : g === 7
              ? '4500000+750000*k'
              : 'k*250000*.25'
    const unit = cash || [7, 5].includes(g) ? 'Rp ' : g === 8 && n === 8 ? 'kg ' : '% '
    const label = cash
      ? t(
          [
            'Orang',
            'Bulan',
            'Belanja',
            'Tagihan',
            'Makanan',
            'Tertunda',
            'Debit',
            'Bulan',
            'Tahun',
            'USD',
          ],
          [
            'People',
            'Months',
            'Spending',
            'Bills',
            'Food',
            'Pending',
            'Debit',
            'Months',
            'Years',
            'USD',
          ],
        )[n]
      : g === 7
        ? t('Tahun pengalaman', 'Years of experience')
        : g === 8
          ? t('Donasi × Rp100.000', 'Donation × Rp100,000')
          : g === 3
            ? t('Penjualan', 'Sales')
            : t('Pendapatan × Rp250.000', 'Income × Rp250,000')
    return {
      ...slider(
        r,
        head +
          `<section class="surface"><strong class="lead" id="total"></strong><div><meter aria-label="${label}" min="0" max="20"></meter></div></section>`,
        `meter{width:100%;height:14px;margin-block:7px;border:0;border-radius:99px;overflow:hidden;background:var(--second);appearance:none}
         meter::-webkit-meter-bar{border:none;border-radius:99px;background:var(--second);height:100%}
         meter::-webkit-meter-optimum-value{background:var(--accent);border-radius:99px}
         meter::-moz-meter-bar{background:var(--accent);border-radius:99px}`,
        `function paint(p){const k=1+Math.round(p*19),{min}=Math;value.textContent=k;document.querySelector("meter").value=k;document.querySelector("#total").textContent="${unit}"+Math.round(${formula}).toLocaleString("${t('id-ID', 'en-US')}")}`,
        label,
      ),
      simulation: true,
    }
  }
  if (r.id === 'g349a')
    return still(
      r,
      head +
        '<article class="surface"><div><h2>Mocha</h2><b>1 ' +
        t('porsi · 5 menit', 'serving · 5 mins') +
        '</b></div><svg viewBox="0 0 160 116" aria-hidden="true"><path d="M109 44H124C155 44 149 83 112 83" fill="none" stroke="var(--accent)" stroke-width="9"/><path d="M22 40H120V63Q120 101 78 101H64Q22 101 22 63Z" fill="var(--accent)"/><path d="M18 106H128M50 26q10-6 0-17M72 26q10-6 0-17M94 26q10-6 0-17" fill="none" stroke="var(--ink)" stroke-width="4" stroke-linecap="round"/></svg><dl><dt>Espresso</dt><dd>15 ml</dd><dt>' +
        t('Susu', 'Milk') +
        '</dt><dd>120 ml</dd><dt>' +
        t('Cokelat', 'Chocolate') +
        '</dt><dd>10 g</dd></dl></article>',
      'article{display:grid;grid-template-columns:1fr 38%;align-items:center;gap:.65rem}h2{line-height:1.2;margin-bottom:.3rem}b{font-size:.91rem;color:var(--accent)}svg{width:100%;max-height:100px}dl{margin:0;grid-column:1/-1;display:grid;grid-template-columns:1fr auto;gap:.25rem}dd{margin:0;font-weight:700;text-align:right}dt,dd{padding-top:.25rem;border-top:1px solid var(--line)}',
    )
  if (type === 'I' && ((!site && g === 1) || (site && g === 9))) return photoPage(r)
  const rows = pick((site ? sites : sections)[g], n)
    .split(',')
    .map((s) => (s.includes(' / ') && /[a-z]/.test(s) ? s.split(' / ')[t(0, 1)] : s))
  const entries = rows.map((s) => '<span>' + esc(s) + '</span>').join('')
  const grid = site ? g === 0 || g === 2 : g === 2 || g === 4
  const photo = site
    ? g === 9 || (g === 0 && [0, 7].includes(n))
    : g === 1 || (g === 5 && [0, 2, 5, 6].includes(n))
  const assets = photo ? ['ridge.webp'] : []
  const hero = photo ? '<img src="ridge.webp" alt="">' : ''
  const css = `section{display:grid;gap:14px}img{display:block;width:100%;height:105px;object-fit:cover;border-radius:10px}article{min-width:0;display:${grid ? 'flex;flex-wrap:wrap' : 'grid'};gap:.5rem}article span{min-width:0;padding:.55rem .85rem;background:var(--canvas);border:1px solid var(--line);border-radius:12px;font-weight:600}article span:first-child{background:var(--second);color:var(--accent-hover);${!grid ? 'font-size:1.2rem' : ''}}.active img{filter:contrast(1.15) saturate(1.6)}.active article span:last-child{background:var(--success);color:white}aside{display:none;color:var(--success);font-weight:bold}.active aside{display:block}${r.id === 'g455a' ? '@media(max-height:380px){.subject{gap:.5rem;margin-block:.45rem}.surface{gap:.5rem;padding:.8rem}img{height:86px}article span{padding:.35rem .6rem}}' : ''}`
  const start = head + '<section class="surface">' + hero + '<article>' + entries + '</article>'
  if (type === 'S') return still(r, start + '</section>', css, assets)
  const outcome = site
    ? [
        '',
        '✓ Beta|✓ Beta|||Export PDF · 25',
        '||||||11.15 · Q&A',
        '',
        '✓ Motion 101|02:42 / 02:42|✓ 56|✓ UI.pdf · 1.2 MB|UX ✓ · 60%|88 / 100|repeat(3, 1fr)|✓ 18 Jun · 20 Jun|✓ Atlas · 275',
        '✓ 21 ≥ 18||Jakarta · 2.1 km|✓ #A15|KTP ✓ · PDF ✓|✓ Studio 2|✓ −6.91 · 107.60|2026 · 12 PDF',
        '',
        '✓ Interview · 19 Jun|✓ Atlas||SVG · 1 / 3|Ayu · Designer|CSS · UI ✓|✓ 14.00|#284 ×|✓ Rp12.000.000',
        '✓ Rp50.000|6 × Rp50.000||Ayu + Nara · Rp60.000|✓ ***|02 · 19 Jun ✓|✓ Jakarta|✓ 11.00',
        '',
      ]
    : [
        '',
        '',
        '|Bayu · Forma · 2025|||||Q3 · API',
        '|||1 × Rp49.000||||JSON · {}',
        '',
        '',
        '',
        '',
        '',
        '✓ Atlas Weekly|||||English · en||Atlas · Bandung · 2019|',
      ]
  const result = pick(outcome[g], n)
  const action = t('Lihat hasil', 'Show result')
  return {
    ...toggle(
      r,
      start + '<aside role="status">' + esc(result) + '</aside></section>',
      css,
      action,
      t('Kembali', 'Back'),
      '',
      assets,
    ),
    simulation: true,
  }
}
