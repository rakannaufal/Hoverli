import { decision } from './decision.mjs'
import { editor } from './fields.mjs'
import { slider } from './kit.mjs'
const records = [
  'Studio~S=44 cm~M=49 cm|Atlas~A=32 m²~B=46 m²|Tee~S=44 × 60 cm~M=49 × 65 cm|Sand~01=Ivory~02=Beige|Cotton~01=5 cm~02=10 cm|Atlas~A=AM~B=BW|Studio~1=Atlas~2=Studio|USB-C~C=✓ USB-C~A=× USB-A|A10~M2=M2 · 6 mm~M4=M4 · 8 mm',
  'Atlas~A=Rp89.000 · 2 d~B=Rp92.000 · 1 d|Studio~A=Rp95.000~B=Rp88.000 ✓|Grade~A=Rp490.000~B=Rp390.000|2019~A=Rp200.000~B=Rp145.000|Unit~1=Rp30.000~10=Rp240.000|Min 6~4=× 4 < 6~8=✓ 8 ≥ 6|100+~100=Rp1.200.000~250=Rp2.500.000|Rp400.000~−5%=Rp380.000~−10%=Rp360.000|Atlas~A=Rp70.000~B=Rp65.000 ✓|Rp96.000~−10%=Rp86.400~−20%=Rp76.800',
  'Cart #4~Ayu=ID · A4~Nia=ID · N4|Team~Ayu=1 × Tee~Raka=2 × Tee|Studio~UI=3 × PDF~UX=2 × PDF|SKU~A01=Atlas~S02=Studio|15 min~5 min=10:00~14 min=01:00|2 SKU~A=Atlas · 2~B=Forma · 1|Tee~S=XS~M=L|Max 4~3=✓ 3~5=× 5|Mocha ×~A=Latte ✓~B=Cocoa ✓|#A13~PDF=A13.pdf~CSV=A13.csv',
  '2 × Box~01=Bandung~02=Jakarta|Locker~B1=120 m~B2=350 m|ID~Ayu=••19~Nia=••74|Jun~20=× 20 Jun~21=✓ 21 Jun|Studio~Lobby=01~Unit=4A|ID~PIN=••••~OTP=••••••|Ayu~ID=Halo!~EN=Hello!|Atlas~PDF=Rp90.000~Gift=Rp •••|Ayu + Ari~A=1 × Mocha~B=1 × Latte|Rp150.000~−50k=Rp100.000~−90k=Rp60.000',
  'QR · 05:00~01=⌗ 021~02=⌗ 024|VA~A=•• 6132~B=•• 4251|Kode/Code~01=AT-123~02=FA-234|COD~Bandung=Rp5.000~Bogor=Rp8.000|Rp98.000~VA=••• 91~ATM=••• 67|Wallet~App=PIN~Web=OTP|Rp100.000~25%=25k + 75k~50%=50k + 50k|Rp600.000~3×=Rp200.000~6×=Rp100.000|Payment~1 h=09:00~24 h=08:00 +1|Rp300.000~24 h=Rp300.000~48 h=Rp0',
  'BIN~4=Visa~51=Mastercard|MM YY~0428=04 · 28~0929=09 · 29|CVV~3=•••~4=••••|Card~••23=02 · 28~••59=11 · 29|Default~••23=✓ 23~••59=✓ 59|3DS~OTP=••••••~App=PIN|USD 10~IDR=Rp160.000~USD=$10|Rp100.000~2%=Rp102.000~3%=Rp103.000|Rp100.000~40%=40k + 60k~90%=90k + 10k|MM YY~02=28 d~03=59 d',
  '',
  '',
  '',
]
records[7] =
  'Invoice~ID=Bandung · 40123~SG=SG · 018956|PO~Atlas=PO-421~Studio=PO-533|Tax~0%=Rp0~10%=Rp10.000|Invoice #08~UI=Rp400.000~UX=Rp350.000|Rp250.000~−20k=Rp230.000~−50k=Rp200.000|Rp500.000~A=200k + 300k~B=50k + 450k|Rp200.000~25%=Rp50.000~50%=Rp100.000|#AT-09~SKU=A12~Qty=2×|Invoice~01=7 d~02=34 d|Jun~Debit=Rp230.000~Kredit=Rp90.000/Credit=Rp90.000'
records[8] =
  'Box #2~A4=210 × 297 mm~A6=105 × 148 mm|Bandung~B1=240 m~C2=1.4 km|18 Jun~AM=08:00~PM=14:00|Rp99.000~VA=•• 912~Wallet=•• 284|Rp200.000~25%=Rp50.000~60%=Rp120.000|#A12~SKU1=1×~SKU2=2×|#B45~JPG=1.2 MB~PDF=2 MB|SKU~A11=12 mo~B12=24 mo|#B12~2026=✓~2028=×|#A15~01=QA~02=✓ QC'
export function commerce(r) {
  const { t, g, n, name } = r
  if ((g === 0 && [5, 6].includes(n)) || (g === 3 && n === 6) || (g === 2 && n === 6))
    return editor(r, 'Atlas', g === 0 && n === 5 ? 'v.toUpperCase().slice(0,3)' : 'v.slice(0,48)', {
      type: g > 0 ? 'textarea' : 'text',
      example: g === 2 ? t('Tanpa plastik', 'No plastic') : g === 3 ? t('Untuk Nia', 'For Nia') : 'Nia',
      label: name,
      css: 'output{text-align:center;font-size:1.65rem;letter-spacing:.04em}',
    })
  if (g === 6 || (g === 1 && [3, 4, 5, 6, 7, 9].includes(n))) {
    const formula =
      g === 6
        ? [
            'k*49000',
            'k*1250',
            '49000*k/30',
            'Math.min(100000,k*5000)',
            'Math.max(0,k-10)*4700',
            'Math.floor(k/5)*25000',
            'k*20000',
            'Math.max(0,150000-k*5000)',
            'k*49000+12000',
            'k*59000',
          ][n]
        : [
            '',
            '',
            '',
            '400000-k*10000',
            'k*(k>=10?24000:30000)',
            'k<6?0:k*30000',
            'k*100*12000',
            '400000*(1-k*.01)',
            '',
            '96000*(1-k*.01)',
          ][n]
    const unit =
      g === 6
        ? t(
            ['anggota', 'GB', 'hari', 'unit', 'GB', 'unit', 'kredit', 'hari', 'bulan', 'bulan'],
            ['seats', 'GB', 'days', 'units', 'GB', 'units', 'credit', 'days', 'months', 'months'],
          )[n]
        : n >= 7
          ? '%'
          : n === 6
            ? '× 100'
            : '×'
    return {
      ...slider(
        r,
        '<div class="surface"><p class="note">' + name + '</p><strong class="lead"></strong></div>',
        '',
        `function paint(p){const k=1+Math.round(p*29);value.textContent=k+" ${unit}";const amount=${formula};document.querySelector('strong').textContent=${g === 1 && n === 5 ? 'k<6?"Min. 6":' : ''}new Intl.NumberFormat("${t('id-ID', 'en-US')}",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(amount)}`,
        t('Jumlah', 'Quantity'),
      ),
      simulation: true,
    }
  }
  if (g === 0 && n <= 4) {
    const subject = [
      '<path d="M105 161Q114 101 180 102Q246 101 255 161M150 63a30 34 0 1 0 60 0a30 34 0 1 0 -60 0" fill="var(--line)"/><g class="glasses" stroke-width="4"><rect x="150" y="52" width="25" height="16" rx="6"/><rect x="185" y="52" width="25" height="16" rx="6"/><path d="M175 59h10"/></g>',
      '<path d="M32 135H328M280 18V135L315 166M28 166L68 135V18" stroke="var(--line)"/><g class="room"><rect x="112" y="75" width="136" height="62" rx="16" fill="white"/><rect x="102" y="106" width="156" height="32" rx="10" fill="var(--line)"/><path d="M117 138v12m126-12v12M180 76v30"/></g>',
      '<rect x="80" y="49" width="88" height="100" rx="8"/><rect class="product" x="191" y="49" width="88" height="100" rx="8" fill="var(--line)"/><path d="M55 150H305"/>',
      '<g stroke="none"><rect x="60" y="34" width="240" height="112" rx="18" fill="var(--canvas)"/><path d="M90 103Q96 45 141 71L269 85Q274 99 269 105Z" style="fill:hsl(27 47% calc(34% + var(--p)*48%))"/></g>',
      '<defs><pattern id="weave" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="var(--line)" stroke="none"/><path d="M0 0V6" stroke-width="5" style="stroke:hsl(calc(var(--p)*360) 46% 32%)"/></pattern></defs><rect x="93" y="23" width="174" height="134" rx="7" fill="url(#weave)"/><path d="M105 35H255V145H105Z" stroke="white" stroke-dasharray="4 4"/>',
    ][n]
    return {
      ...slider(
        r,
        '<div class="surface"><p class="note">' +
          name +
          '</p><svg aria-hidden="true" viewBox="0 0 360 180" stroke="currentColor" stroke-width="2" fill="none">' +
          subject +
          '</svg></div>',
        '.surface svg{width:100%}.glasses{transform-origin:180px 60px;transform:scale(calc(.78 + var(--p)*.5))}.room{transform-origin:center;transform:translateX(calc(90px * var(--p) - 45px))}.product{transform-origin:235px 150px;transform:scale(calc(.55 + var(--p)*.62))}',
        'function paint(p){main.style.setProperty("--p",p)}',
        t('Pratinjau', 'Preview'),
      ),
      simulation: true,
    }
  }
  return decision(r, records)
}
