import { choice } from './choice.mjs'
import { esc, repeat, slider, toggle } from './kit.mjs'

const visual = `
.swatches{display:flex;gap:4px;width:100%;border-radius:10px;overflow:hidden}
.swatches i{display:block;flex:1;min-width:0;height:72px}
.swatches.small i{height:32px}
.swatches span{align-self:center;width:4.35rem;font-size:.875rem;font-weight:700}
.lab{display:grid;align-content:center;gap:.65rem;min-height:184px}
.lab>*,.swatches>*{min-width:0}
.lab strong{border-radius:12px;display:grid;place-items:center;min-height:82px;text-align:center;font-size:1.35rem}
.lab output{font-size:.95rem;font-weight:650}
.lab img,.cover img{display:block;width:100%;object-fit:cover;border-radius:10px;height:94px}
@media(max-height:380px){.subject{margin-block:.45rem;gap:.55rem}.lab{min-height:149px}.swatches:not(.small) i{height:56px}}
`
const swatches = (count, label = '') =>
  '<div class="swatches">' +
  (label ? '<span>' + esc(label) + '</span>' : '') +
  repeat(count, () => '<i></i>') +
  '</div>'
const tone = `function luminance(channels){
 const [r,g,b]=channels.map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
 return .2126*r+.7152*g+.0722*b
}`
const mapper = `
 function linear(chroma){
  const h=36*Math.PI/180,x=chroma*Math.cos(h),y=chroma*Math.sin(h)
  const l=(.71+.3963377774*x+.2158037573*y)**3
  const m=(.71-.1055613458*x-.0638541728*y)**3
  const s=(.71-.0894841775*x-1.291485548*y)**3
  return [4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s]
 }
 function inside(rgb){return rgb.every(x=>x>=0&&x<=1)}
 function colour(rgb){return 'color(srgb-linear '+rgb.map(v=>Math.min(1,Math.max(0,v))).join(" ")+')'}
 let low=0,high=.45
 for(let i=0;i<12;i++){const m=(low+high)/2;if(inside(linear(m)))low=m;else high=m}
 const target=.04+.40*p
`
function compare(r, label, body, css, change, why, assets = []) {
  return {
    ...slider(
      r,
      '<div class="legend">' + esc(r.name) + '</div><div class="surface lab">' + body + '</div>',
      visual + css,
      `const lab=document.querySelector('.lab')
const chips=Array.from(lab.querySelectorAll('i'))
const describe=lab.querySelector('output')
function paint(p){
 lab.style.setProperty('--p',p)
 ${change}
}`,
      label,
      45,
      assets,
    ),
    why,
  }
}

// Five horizontal bands, averaged from the bundled images at authoring time.
// Precomputing them also works from a file:// URL without reading tainted pixels.
const bands = {
  ridge: ['63567e', 'b2838b', '8c6d85', '3f4066', '273153'],
  valley: ['559bd7', '92bfda', '5b92aa', '2e647c', '316378'],
  coast: ['eca16c', 'a4876e', '495a5f', '17545f', '1a5862'],
}
function cover(r, sample) {
  const { t } = r
  const images = Object.keys(bands)
  return choice(
    r,
    t('Gambar', 'Image'),
    t(['Bukit', 'Danau', 'Laut'], ['Hills', 'Lake', 'Sea']),
    (label, i) => {
      const file = images[i],
        colors = bands[file]
      const art = '<img src="' + file + '.webp" alt="' + esc(label) + '">'
      const row =
        '<div class="swatches small">' +
        colors.map((c) => '<i style="background:#' + c + '"></i>').join('') +
        '</div>'
      return (
        '<div class="cover">' +
        art +
        (sample
          ? row + '<output>#' + colors[0] + ' · #' + colors[4] + '</output>'
          : '<strong style="background:#' + colors[4] + '">Atlas · 0' + (i + 1) + '</strong>') +
        '</div>'
      )
    },
    {
      assets: images.map((file) => file + '.webp'),
      buttons: true,
      css:
        visual +
        '.cover{display:grid;gap:.45rem}.cover strong{display:block;padding:.6rem .8rem;color:white;border-radius:10px}.cover output{font-size:.88rem}',
      why: sample
        ? t(
            'Palet berasal dari rata-rata lima pita horizontal yang dihitung saat aset dibuat. Warna diurutkan dari atas ke bawah.',
            'These colours were sampled at build time from five horizontal bands, ordered from top to bottom.',
          )
        : t(
            'Warna di bagian bawah sampul menjadi latar judul. Teks tetap putih di ketiga pilihan gelap.',
            'The lower band of each cover supplies the title background. All three dark shades support white type.',
          ),
    },
  )
}

export function colourStudy(r) {
  const { t, g, n } = r
  if (g === 7) return themeStudy(r)
  if (n === 0)
    return compare(
      r,
      t('Bobot warna kedua', 'Second colour weight'),
      swatches(1, 'sRGB') + swatches(1, 'OKLab'),
      '.lab .swatches i{height:60px;border-radius:8px}',
      `chips.forEach((chip,i)=>{chip.style.background="color-mix(in "+(i?"oklab":"srgb")+",#154bb8 "+(100-100*p)+"%, #ffcb47)"})`,
      t(
        'Campurkan warna yang sama di dua ruang warna. Bandingkan tingkat terang di titik tengah.',
        'Mix the same pair in two colour spaces. Compare midpoint lightness.',
      ),
    )
  if (n === 1)
    return compare(
      r,
      t('Kroma sumber', 'Source chroma'),
      swatches(1, t('Potong', 'Clip')) + swatches(1, t('Petakan', 'Map')) + '<output></output>',
      '.lab .swatches i{height:45px;border-radius:8px}',
      mapper +
        `chips[0].style.background=colour(linear(target));chips[1].style.background=colour(linear(Math.min(target,low)))
      value.textContent=target.toFixed(2);describe.textContent="sRGB · C ≤ "+low.toFixed(3)`,
      t(
        'Baris atas membatasi saluran RGB. Baris bawah menurunkan kroma OKLCH hingga semua saluran masuk rentang sRGB.',
        'The first strip clips RGB channels. The second reduces OKLCH chroma until all channels fit in sRGB.',
      ),
    )
  if (n === 2)
    return compare(
      r,
      t('Rona', 'Hue'),
      '<strong>Aa · Hoverli</strong><output></output>',
      'strong{color:white}',
      tone +
        `
       const chip=lab.querySelector("strong")
       let l=72,ratio=0
       while(ratio<4.6&&l>0){
        chip.style.backgroundColor="hsl("+Math.round(360*p)+" 68% "+l--+"%)"
        const values=getComputedStyle(chip).backgroundColor.match(/\\d+/g).map(x=>Number(x)/255)
        ratio=1.05/(luminance(values)+.05)
       }
       describe.textContent=ratio.toFixed(2)+":1";value.textContent=Math.round(360*p)+"°"`,
      t(
        'Teks tetap putih. Kecerahan latar diturunkan hingga kontrasnya sedikit di atas 4,5 banding 1.',
        'Type stays white. The background is darkened until its contrast is just over 4.5 to 1.',
      ),
    )
  if (n === 3)
    return compare(
      r,
      t('Rona dasar', 'Base hue'),
      swatches(9) + '<output>10 · 20 · 30 · 40 · 50 · 60 · 70 · 80 · 90</output>',
      '.swatches{gap:0}.lab output{font-size:.82rem}',
      `chips.forEach((chip,i)=>chip.style.background="oklch("+(10+i*10)+"% .095 "+Math.round(355*p)+")");value.textContent=Math.round(355*p)+"°"`,
      t(
        'Sembilan tingkat kecerahan OKLCH memakai rona dan kroma yang sama.',
        'Nine OKLCH lightness values share the same hue and chroma.',
      ),
    )
  if (n === 4)
    return compare(
      r,
      t('Kroma maksimum', 'Maximum chroma'),
      swatches(9) + '<output></output>',
      '.swatches i{position:relative}.outside:after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(135deg,transparent 0 5px,#132033 5px 7px)}',
      mapper +
        `let count=0
       chips.forEach((chip,i)=>{const rgb=linear(i*target/8);chip.style.background=colour(rgb);chip.classList.toggle("outside",!inside(rgb));if(!inside(rgb))count++})
       value.textContent=target.toFixed(2);describe.textContent=count+" / 9 · ${t('di luar sRGB', 'outside sRGB')}"`,
      t(
        'Garis miring menandai warna yang tidak dapat direpresentasikan dalam rentang sRGB.',
        'Hatching marks colours that cannot be represented inside sRGB.',
      ),
    )
  if (n === 5)
    return compare(
      r,
      t('Posisi rona', 'Hue position'),
      swatches(1, t('Pendek', 'Short')) + swatches(1, t('Panjang', 'Long')),
      '.lab i{height:54px;border-radius:8px}',
      `chips.forEach((chip,i)=>chip.style.background="hsl("+(330+p*(i?-250:110))+" 75% 52%)")`,
      t(
        'Kedua jalur menghubungkan 330° ke 80°. Jalur pendek melewati merah dan jalur panjang melewati biru.',
        'Both paths connect 330° to 80°. The short arc passes red, the long one passes blue.',
      ),
    )
  if (n === 6)
    return compare(
      r,
      t('Dingin atau hangat', 'Cool or warm'),
      '<div class="warm"><img src="valley.webp" alt="' + t('Danau', 'Lake') + '"></div>' + swatches(1),
      '.warm{position:relative;overflow:hidden;border-radius:10px}.warm:after{position:absolute;inset:0;content:"";background:var(--light);mix-blend-mode:overlay}.lab .swatches i{height:17px}',
      `const light="color-mix(in srgb,#83bef8 "+(100-100*p)+"%,#ffc681)";lab.style.setProperty("--light",light);chips[0].style.background=light`,
      t(
        'Tintanya bergerak dari biru ke jingga. Geser untuk menilai kesan hangat atau dingin, tanpa mengukur suhu fisik.',
        'A tint ranges from blue to orange. Compare warm and cool impressions without measuring physical temperature.',
      ),
      ['valley.webp'],
    )
  if (n === 7)
    return choice(
      r,
      t('Acuan putih', 'White reference'),
      t(['Biru', 'Netral', 'Kuning'], ['Blue', 'Neutral', 'Yellow']),
      (_, i) =>
        '<div class="white-point"><img src="ridge.webp" alt=""><i style="background:' +
        ['#d0e4ff', '#fff', '#ffe1ac'][i] +
        '"></i></div><output>RGB · ' +
        ['208 228 255', '255 255 255', '255 225 172'][i] +
        '</output>',
      {
        buttons: true,
        assets: ['ridge.webp'],
        simulation: true,
        css: '.white-point{display:flex;gap:.6rem;margin-bottom:.5rem}.white-point img{width:70%;height:115px;object-fit:cover;border-radius:9px}.white-point i{flex:1;border:1px solid var(--field-line);border-radius:9px}[data-view="0"] img{filter:sepia(.4) saturate(1.4)}[data-view="2"] img{filter:hue-rotate(326deg)}',
        why: t(
          'Pilih acuan yang tampak putih. Contoh lokal memperagakan koreksi rona berlawanan, bukan kalibrasi kamera.',
          'The local preview applies a compensating tint for the selected white reference. It does not calibrate a camera.',
        ),
      },
    )
  if (n === 8) return cover(r, true)
  return compare(
    r,
    t('Kecerahan sampel', 'Sample lightness'),
    swatches(2) + '<output></output>',
    '.swatches{gap:0}',
    `const L=.3+.4*p
     chips[0].style.background="oklab(.5 .03 -.04)"
     chips[1].style.background="oklab("+L+" .03 -.04)"
     describe.textContent="ΔE OK · "+Math.abs(L-.5).toFixed(3)
     value.textContent="L "+L.toFixed(2)`,
    t(
      'Kedua sampel hanya berbeda pada sumbu L. Jarak Euclidean OKLab menjadi selisih mutlak tingkat kecerahan.',
      'The samples differ only on the L axis. Their OKLab Euclidean distance is the absolute lightness difference.',
    ),
  )
}

function themeStudy(r) {
  const { t, n } = r
  const panel = (body) =>
    '<div class="legend">' + esc(r.name) + '</div><div class="surface lab">' + body + '</div>'
  const chip = '<b>' + t('Simpan', 'Save') + '</b>'
  const styles =
    visual +
    `
.lab b{display:block;background:var(--accent);color:white;text-align:center;padding:.6rem .9rem;border-radius:30px;justify-self:center;max-width:100%}
.lab article{display:grid;gap:.65rem;min-width:0;padding:1rem;border-radius:12px;background:var(--canvas)}
.lab article strong{min-height:auto}
.pair{display:flex;gap:.6rem;justify-content:center;align-items:center;flex-wrap:wrap}
`
  if (n === 0)
    return {
      ...toggle(
        r,
        panel(
          '<div class="pair"><input id="example" checked type="checkbox"><label for="example">' +
            t('Aksen kontrol', 'Control accent') +
            '</label></div>',
        ),
        styles +
          '.pair input{width:44px;height:44px;accent-color:var(--accent)}.active .pair input{accent-color:auto}',
        t('Gunakan aksen sistem', 'Use system accent'),
        t('Gunakan aksen situs', 'Use site accent'),
        'document.querySelector("input").checked=true',
      ),
      why: t(
        'Kontrol asli peramban dapat memakai aksen sistem. Hasilnya mengikuti peramban dan perangkat.',
        'A native form control can use the system accent. Its appearance depends on the browser and device.',
      ),
    }
  if (n === 1)
    return compare(
      r,
      t('Jam setempat', 'Local time'),
      '<strong>Atlas</strong><output></output>',
      'strong{background:var(--stage);color:white}.day strong{background:var(--canvas);color:var(--ink)}',
      `const hour=Math.round(p*23),day=hour>=6&&hour<18;lab.classList.toggle("day",day);value.textContent=String(hour).padStart(2,"0")+".00";describe.textContent=day?"${t('Siang', 'Day')}":"${t('Malam', 'Night')}"`,
      t(
        'Mode siang berlaku pukul 06.00 sampai sebelum pukul 18.00. Jam perangkat tidak berubah.',
        'Day mode runs from 06:00 up to 18:00. The device clock is unaffected.',
      ),
    )
  if (n === 2) return cover(r, false)
  if (n === 3)
    return compare(
      r,
      t('Latar', 'Background'),
      '<strong>Atlas</strong><output></output>',
      '',
      tone +
        `
      const v=Math.round(255*p),L=luminance([v/255,v/255,v/255])
      const chip=lab.querySelector("strong")
      chip.style.color=L>.179?"#000":"#fff"
      chip.style.background="rgb("+[v,v,v].join(",")+")"
      describe.textContent=Math.max((L+.05)/.05,1.05/(L+.05)).toFixed(2)+":1"`,
      t(
        'Teks beralih antara hitam dan putih sesuai rasio kontras tertinggi.',
        'The text switches between black and white according to the higher contrast ratio.',
      ),
    )
  if (n === 4 || n === 5) {
    const scope = n === 5
    return {
      ...toggle(
        r,
        panel('<article><strong>Atlas</strong><div class="pair">' + chip + chip + '</div></article>'),
        styles +
          (scope
            ? '.active .pair b:last-child{--accent:var(--stage)}'
            : '.active article{--canvas:var(--line);--accent:var(--stage)}'),
        scope ? t('Ubah sisi kanan', 'Change right side') : t('Ubah induk', 'Change parent'),
        t('Pulihkan', 'Restore'),
      ),
      why: scope
        ? t(
            'Hanya anak kedua yang mendapat token baru.',
            'Only the second child receives the new token.',
          )
        : t(
            'Kedua anak mewarisi satu nilai dari wadahnya.',
            'Both children inherit the token from their parent.',
          ),
    }
  }
  if (n === 6)
    return {
      ...toggle(
        r,
        panel(
          '<div class="pair">' +
            chip +
            '<b class="trial">' +
            t('Coba', 'Preview') +
            '</b></div><output></output>',
        ),
        styles +
          '.trial{--accent:var(--stage)}.active .pair b{--accent:var(--stage)}.lab output{text-align:center}.lab output:empty{display:none}',
        t('Terapkan pratinjau', 'Apply preview'),
        t('Urungkan', 'Undo'),
        `document.querySelector("output").textContent=active?"${t('Hanya di demo ini', 'Only in this demo')}":""`,
      ),
      why: t(
        'Pratinjau di kanan dapat diterapkan dan dibatalkan tanpa mengubah pengaturan perangkat.',
        'Apply or undo the right-hand preview without changing your device settings.',
      ),
    }
  if (n === 7)
    return {
      ...toggle(
        r,
        panel(
          '<div class="pair">' +
            chip +
            '<b class="target">' +
            t('Salinan', 'Copy') +
            '</b></div><output></output>',
        ),
        styles +
          '.lab .target{--accent:var(--stage)}.lab output{text-align:center;overflow-wrap:anywhere}',
        t('Salin tema', 'Copy theme'),
        t('Urungkan', 'Undo'),
        `const source=document.querySelector(".pair b")
       const config=JSON.stringify({accent:getComputedStyle(source).getPropertyValue("--accent").trim()})
       const target=document.querySelector(".target")
       if(active)target.style.setProperty("--accent",JSON.parse(config).accent)
       else target.style.removeProperty("--accent")
       document.querySelector("output").textContent=active?config:"{}"`,
      ),
      why: t(
        'Ekspor satu token ke JSON lalu baca kembali untuk salinan di kanan. Data hanya berpindah di memori halaman.',
        'Export a token to JSON and read it into the copy on the right. Data stays in page memory.',
      ),
    }
  if (n === 8)
    return choice(
      r,
      t('Ruang kerja', 'Workspace'),
      ['Atlas', 'Aria', 'Forma'],
      (v, i) =>
        '<div class="brand" style="--brand:' +
        ['#154bb8', '#00633d', '#7625af'][i] +
        '"><strong>' +
        v +
        '</strong><span>UI · 0' +
        (i + 1) +
        '</span></div>',
      {
        buttons: true,
        css: '.brand{display:grid;align-content:center;gap:.5rem;padding:1.35rem;background:var(--brand);color:white;border-radius:12px}.brand strong{font-size:1.65rem}',
        why: t(
          'Nama dan aksen mengikuti ruang kerja aktif. Gaya halaman induk tetap sama.',
          'The title and accent follow the current workspace without affecting the surrounding page.',
        ),
      },
    )
  return compare(
    r,
    t('Rona aksen', 'Accent hue'),
    '<strong>Atlas</strong><div class="swatches small"><i></i></div><output></output>',
    'strong{color:white;background:var(--chosen)}.swatches i{background:linear-gradient(90deg,#d54960,#d5bc49,#40bb70,#468dde,#8752cb,#d54960);position:relative}.swatches i:after{content:"";position:absolute;inset:0 auto 0 calc(95%*var(--p));width:5%;border:3px solid var(--ink);background:white;border-radius:8px}',
    `const hue=Math.round(360*p)
     lab.style.setProperty("--chosen","hsl("+hue+" 66% 24%)")
     describe.textContent="hsl("+hue+" 66% 24%)"
     value.textContent=hue+"°"`,
    t(
      'Aksen dipilih dari lingkaran rona dengan kecerahan dibatasi agar teks putih terbaca.',
      'Choose the accent hue with lightness capped to keep white type readable.',
    ),
  )
}
