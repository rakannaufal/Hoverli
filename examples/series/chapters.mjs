import { lab, pair } from './lab.mjs'
import { specimen, limits, palette, pick, diagramGround } from './studio.mjs'
import { plates, diagram } from './illustrations.mjs'

const stories = [
  ['Ekspedisi|Expedition', 'Tahap perjalanan|Trip stages', [7, 0, 3, 10], [1, 12, 32, 41], 'km'],
  ['Pameran|Exhibition', 'Panduan museum|Museum tours', [2, 9, 11, 5], [4, 13, 19, 28], 'min'],
  ['Habitat|Habitat', 'Peta ketinggian|Elevation maps', [8, 6, 4, 1], [0, 18, 102, 568], 'm'],
  [
    'Persiapan|Preparation',
    'Daftar perlengkapan|Packing checklists',
    [2, 11, 10, 0],
    [1, 2, 6, 15],
    'kg',
  ],
  ['Cuaca|Weather', 'Kondisi lokasi|Local conditions', [3, 5, 10, 7], [8, 11, 19, 23], '°C'],
]
const steps = [
  [
    'a07b',
    'Navigasi bab|Chapter navigation',
    'Garis di samping judul menunjukkan bagian aktif.|A rule by the title identifies the current chapter.',
    '.on{border-left:4px solid var(--contour-blue);padding-left:10px;background:var(--second);border-radius:6px}',
  ],
  [
    'a21a',
    'Penomoran bab|Chapter number',
    'Nomor tetap di sudut sementara judul bab berubah.|A fixed corner number updates as chapters change.',
    '.current{display:block;position:absolute;right:6%;top:7%;font-size:1.8rem;color:var(--accent)}',
  ],
  [
    'a62b',
    'Pergantian ilustrasi|Illustration swap',
    'Setiap langkah mengganti ilustrasi beserta judulnya.|Each step swaps the illustration and its heading.',
    'figure{width:89%}ol{display:none}figure svg{max-height:174px}',
  ],
  [
    'a63a',
    'Penghitung|Count up',
    'Angka bertambah dari nol saat memasuki setiap bagian.|The value counts up from zero on each section entry.',
    '.value{display:block;color:var(--accent);font-size:1.8rem;font-weight:700;font-variant-numeric:tabular-nums}',
  ],
  [
    'a65b',
    'Tema bab|Chapter theme',
    'Latar dan warna teks mengikuti suasana bab.|Background and text colors follow the chapter.',
    '.stage[data-index="1"]{background-color:var(--second)}.stage[data-index="2"]{background:var(--line)}.stage[data-index="3"]{background:white}.stage:is([data-index="2"],[data-index="3"]) :is(li,figure){color:var(--ink)}.stage .on{text-decoration:underline;text-underline-offset:.25em}',
  ],
  [
    'a57f',
    'Jejak bacaan|Reading history',
    'Penanda bagian yang telah dikunjungi tetap terisi saat kembali.|Visited chapter markers stay filled on the way back.',
    'li:before{content:"";display:inline-block;border:1px solid currentColor;width:.55em;height:.55em;border-radius:50%;margin-right:8px}.seen:before{background:var(--aqua)}',
  ],
  [
    'a58f',
    'Kemunculan ulang|Reentry',
    'Lapisan ilustrasi kembali tersusun saat bab dikunjungi lagi.|The illustration reassembles when the chapter reenters.',
    'figure .item{transform-box:fill-box;transform-origin:center;animation:reveal .48s both}.item:nth-child(2){animation-delay:.1s}.item:nth-child(3){animation-delay:.2s}.item:nth-child(4){animation-delay:.3s}@keyframes reveal{from{transform:translateY(35px) scale(.56);opacity:0}}',
  ],
]
export const chapters = lab(steps, stories, (id, [title, why, css], [name, where, ids, values, units]) =>
  specimen({
    id,
    trigger: 'scroll',
    goal: 'explore',
    component: 'navigation',
    topic: 'scroll',
    title: pair(title, name),
    where,
    reason: why,
    result: why,
    task: 'Gulir empat bagian lalu kembali ke awal.|Scroll through four sections and then back to the start.',
    advice: limits.scroll,
    make(t) {
      const names = ids.map((i) => pick(t, plates[i][0]))
      return {
        engine: 'observer',
        technique: 'IntersectionObserver · threshold',
        html:
          '<main><div class="stage"><strong class="current"></strong><ol>' +
          names.map((n) => '<li>' + n + '</li>').join('') +
          '</ol><figure><div></div><strong></strong><span class="value"></span></figure></div><small>' +
          pick(t, name) +
          '</small></main>' +
          ids
            .map(
              (i) =>
                '<div class="chapter"><template>' + diagram(plates[i].slice(2)) + '</template></div>',
            )
            .join(''),
        css:
          palette +
          'body{display:block}main{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%)}.stage{display:flex;align-items:center;justify-content:space-evenly;background:' +
          diagramGround +
          ';color:var(--ink);padding:10px}.chapter{height:82vh}ol{padding:0;list-style:none;width:42%;font-size:clamp(.78rem,3vw,1rem)}li{padding:7px 4px;color:var(--muted)}.on{color:var(--accent);font-weight:bold}figure{width:56%;text-align:center;margin:0}figure svg{width:100%}.value,.current{display:none}' +
          css +
          '@media(prefers-reduced-motion:reduce){.stage,figure .item{animation:none;transition:none}}',
        js: `
 const sections=[...document.querySelectorAll('.chapter')]
 const labels=[...document.querySelectorAll('li')]
 const output=document.querySelector('figure')
 const frame=document.querySelector('.stage')
 const media=matchMedia('(prefers-reduced-motion:reduce)')
 let active=-1,raf=0
 function select(i){
  if(i===active)return
  active=i
  labels.forEach((el,k)=>el.classList.toggle('on',k===i))
  labels[i].classList.add('seen')
  frame.dataset.index=i
  frame.querySelector('.current').textContent='0'+(i+1)
  output.querySelector('div').replaceChildren(sections[i].firstElementChild.content.cloneNode(true))
  output.querySelector('strong').textContent=labels[i].textContent
  ${
    id.startsWith('a63')
      ? `
  cancelAnimationFrame(raf)
  const max=${JSON.stringify(values)}[i],start=performance.now()
  function count(time){
   const t=media.matches||location.hash==='#poster'?1:Math.max(0,Math.min(1,(time-start)/370))
   output.querySelector('span').textContent=Math.round(max*t)+' ${units}'
   if(t<1)raf=requestAnimationFrame(count)
  }
  count(start)`
      : ''
  }
 }
 const center=new IntersectionObserver(()=>{
  const i=sections.findIndex(node=>node.getBoundingClientRect().bottom>=innerHeight/2)
  if(i>=0)select(i)
 },{threshold:Array.from({length:21},(_,i)=>i/20)})
 if(location.hash==='#poster')select(1)
 else{select(0);sections.forEach(node=>center.observe(node))}
 addEventListener('pagehide',()=>{center.disconnect();cancelAnimationFrame(raf)},{once:true})`,
      }
    },
  }),
)
