import { lab, pair } from './lab.mjs'
import { specimen, palette, pick, limits, diagramGround } from './studio.mjs'

const layouts = [
  [
    'Daftar peringkat|Leaderboard',
    'Papan skor|Scoreboards',
    'display:grid;gap:5px;width:86%',
    'display:flex;justify-content:space-between;padding:5px 13px;border-radius:8px',
  ],
  [
    'Kisi kartu|Card grid',
    'Katalog kartu|Card catalogs',
    'display:grid;gap:7px;grid-template-columns:repeat(3,1fr);width:90%',
    'display:grid;justify-items:center;gap:6px;padding:8px 4px;border-radius:12px',
  ],
  [
    'Label angka|Numeric chips',
    'Daftar label|Tag collections',
    'display:flex;gap:7px;flex-wrap:wrap;width:80%',
    'display:flex;gap:7px;align-items:center;padding:7px 11px;border-radius:22px',
  ],
  [
    'Diagram kolom|Column chart',
    'Ringkasan kuantitas|Quantity summaries',
    'display:flex;align-items:flex-end;justify-content:center;gap:6px;width:100%;min-height:155px',
    'display:grid;gap:4px;padding:6px 3px;width:14%;justify-items:center;align-content:space-between;border-radius:7px;height:calc(48px + var(--value)*1px)',
  ],
  [
    'Ubin bertingkat|Masonry tiles',
    'Kumpulan statistik|Metric collections',
    'columns:2;column-gap:6px;width:84%',
    'display:flex;align-items:center;justify-content:space-between;break-inside:avoid;padding:6px 9px;margin-bottom:6px;border-radius:10px;height:calc(31px + var(--value)*.34px)',
  ],
]
const edits = [
  [
    'k06b',
    'Urut menaik|Ascending sort',
    'Kecil ke besar|Sort ascending',
    'Nilai terkecil berpindah ke awal.|The smallest value moves to the first position.',
    'cards.toSorted((a,b)=>value(a)-value(b))',
  ],
  [
    'k52a',
    'Urutan alami|Natural sort',
    'Urutkan nomor|Sort numbers',
    'Nomor 2 berada sebelum nomor 10 dalam urutan numerik.|Item 2 precedes item 10 in numeric order.',
    'cards.toSorted((a,b)=>a.dataset.key.localeCompare(b.dataset.key,"en",{numeric:true}))',
  ],
  [
    'k55a',
    'Urutan khusus|Custom sort',
    'Dahulukan ganjil|Odd first',
    'Nomor ganjil ditempatkan di depan tanpa mengacak urutannya.|Odd IDs move first and retain their relative order.',
    'cards.toSorted((a,b)=>b.dataset.key%2-a.dataset.key%2)',
  ],
  [
    'k51a',
    'Urutan dua kolom|Multi-column sort',
    'Kelompok dan nilai|Group and value',
    'Nomor dikelompokkan menurut puluhan, lalu nilai terbesar di tiap kelompok didahulukan.|IDs are grouped by tens, then ranked by descending value within each group.',
    'cards.toSorted((a,b)=>Math.floor(a.dataset.key/10)-Math.floor(b.dataset.key/10)||value(b)-value(a))',
  ],
  [
    'k33a',
    'Filter cepat|Quick filter',
    'Nilai ≥ 50|Score ≥ 50',
    'Nilai di bawah 50 disisihkan dan ruang kosong tertutup.|Scores below 50 disappear and the gaps close.',
    'cards.filter(c=>value(c)>=50)',
  ],
  [
    'k41a',
    'Filter rentang|Range filter',
    'Rentang 30–70|Range 30–70',
    'Hanya nilai di dalam rentang yang tersisa.|Only values inside the range remain.',
    'cards.filter(c=>value(c)>=30&&value(c)<=70)',
  ],
  [
    'k40a',
    'Filter pengecualian|Exclusion filter',
    'Kecualikan #2|Exclude #2',
    'Item yang dikecualikan keluar tanpa mengubah urutan lainnya.|The excluded item leaves without changing the remaining order.',
    'cards.filter(c=>c.dataset.key!=="2")',
  ],
  [
    't57b',
    'Rotasi daftar|List rotation',
    'Terakhir ke awal|Last to first',
    'Elemen terakhir menggeser item lain satu posisi.|The last element displaces the others by one position.',
    '[cards.at(-1),...cards.slice(0,-1)]',
  ],
  [
    't57g',
    'Urutan terbalik|Reverse order',
    'Balik urutan|Reverse order',
    'Posisi di kedua ujung daftar bertukar sekaligus.|Items at opposite ends trade places together.',
    'cards.toReversed()',
  ],
  [
    't57l',
    'Pertukaran posisi|Position swap',
    'Tukar #12 dan #21|Swap #12 and #21',
    'Dua elemen saling bertukar tanpa menggeser tetangga.|Two elements exchange places without moving their neighbors.',
    '[cards[0],cards[4],cards[2],cards[3],cards[1],cards[5]]',
  ],
  [
    't58b',
    'Nilai tertinggi|Top results',
    'Tiga teratas|Top three',
    'Tiga nilai tertinggi tetap terlihat dalam urutan peringkat.|The three highest scores remain in ranked order.',
    'cards.toSorted((a,b)=>value(b)-value(a)).slice(0,3)',
  ],
  [
    't58g',
    'Filter gabungan|Combined filter',
    'Genap dan ≥ 40|Even and ≥ 40',
    'Dua syarat menentukan posisi yang tersisa.|Two constraints determine which entries remain.',
    'cards.filter(c=>c.dataset.key%2===0&&value(c)>=40)',
  ],
  [
    'b05b',
    'Penyisipan|Insertion',
    'Sisipkan #6|Insert #6',
    'Item baru menempati posisi ketiga.|A new entry takes the third position.',
    '[...cards.slice(0,2),create(6,58),...cards.slice(2)]',
  ],
  [
    'b05g',
    'Penambahan di awal|Prepend',
    'Tambah di awal|Prepend item',
    'Item baru menggeser seluruh deretan dari awal.|A new first entry shifts the entire collection.',
    '[create(9,77),...cards]',
  ],
  [
    'b05l',
    'Penggantian kelompok|Batch replacement',
    'Ganti tiga item|Replace three',
    'Tiga item lama diganti oleh dua item baru.|Two new items replace three existing ones.',
    '[cards[0],create(1,72),create(5,36),...cards.slice(4)]',
  ],
]
export const reflow = lab(
  edits,
  layouts,
  (id, [action, whyControl, why, expression], [subject, where, layout, card]) =>
    specimen({
      id,
      component: 'list',
      topic: 'layout',
      goal: 'organize',
      trigger: 'press',
      title: pair(action, subject),
      where,
      reason: why,
      result: why,
      task: pair(
        whyControl,
        'Tekan lagi untuk mengembalikan urutan semula.|Press again to restore the original order.',
        '. ',
      ),
      advice: limits.spatial,
      make(t) {
        const apply = pick(t, whyControl)
        return {
          engine: 'autoanimate',
          technique: 'autoAnimate · DOM order',
          html:
            '<main><div class="stage"><ol aria-live="polite" aria-label="' +
            pick(t, subject) +
            '"></ol></div><button type="button" id="go">' +
            apply +
            '</button></main>',
          css:
            palette +
            '.stage{background:' +
            diagramGround +
            ';padding:10px 5px;min-height:max(250px,var(--scene-height))}ol{list-style:none;padding:0;margin:0;' +
            layout +
            '}li{font-size:clamp(.8125rem,3.8vw,.88rem);font-weight:600;line-height:1.2;color:var(--navy);background:var(--chip);font-variant-numeric:tabular-nums;' +
            card +
            '}li b{font-weight:800}',
          js: `
const list=document.querySelector('ol')
const button=document.querySelector('#go')
function create(key,n){
 const el=document.createElement('li')
 const name=document.createElement('span')
 name.textContent='#'+key
 const count=document.createElement('b')
 count.textContent=n
 el.append(name,count)
 el.dataset.key=key
 el.style.setProperty('--value',n)
 el.style.setProperty('--chip','var(--'+['sky','butter','aqua','line'][key%4]+')')
 return el
}
const value=el=>Number(el.lastChild.textContent)
const cards=[[8,46],[12,81],[2,63],[11,25],[21,91],[4,33]].map(([key,n])=>create(key,n))
list.append(...cards)
const media=matchMedia('(prefers-reduced-motion:reduce)')
let controller
function configure(){
 controller?.destroy()
 controller=media.matches?undefined:FormKit.autoAnimate(list,{duration:400,easing:'cubic-bezier(.2,.8,.2,1)'})
}
configure()
let active=false
button.addEventListener('click',()=>{
 active=!active
 const next=active?${expression}:cards
 for(const el of [...list.children])if(!next.includes(el))el.remove()
 next.forEach((el,i)=>{if(list.children[i]!==el)list.insertBefore(el,list.children[i]||null)})
 button.textContent=active?'${t('Kembalikan', 'Restore')}':'${apply}'
})
media.addEventListener('change',configure)
if(location.hash==='#poster'){
 controller?.disable()
 button.click()
}
addEventListener('pagehide',()=>controller?.destroy(),{once:true})
`,
        }
      },
    }),
)
