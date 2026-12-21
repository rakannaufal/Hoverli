import { lab, pair } from './lab.mjs'
import { scrubber } from './scrubber.mjs'
import { pick } from './studio.mjs'
import { plates, diagram } from './illustrations.mjs'

const frames = [
  [
    'Judul utama|Main title',
    'Pembuka video perjalanan|Travel video intro',
    0,
    'grid-template-rows:1fr auto',
    'font-size:clamp(1.15rem,4.8vw,1.65rem)',
  ],
  [
    'Takarir bawah|Lower third',
    'Identifikasi lokasi|Location identification',
    3,
    'grid-template-columns:42% 58%',
    'border-bottom:4px solid var(--aqua);text-align:left',
  ],
  [
    'Kredit akhir|End credits',
    'Penutup film pendek|Short film ending',
    2,
    'align-content:center',
    'font-weight:500;letter-spacing:.25em;text-transform:uppercase',
  ],
  [
    'Judul vertikal|Vertical title',
    'Sorotan produk|Product spotlights',
    6,
    'grid-template-columns:1fr 24%',
    'writing-mode:vertical-rl;letter-spacing:.1em',
  ],
  [
    'Layar terbagi|Split screen',
    'Video tutorial|Video tutorials',
    9,
    'grid-template-columns:55% 45%',
    'display:grid;place-items:center;height:100%;background:var(--sky);color:var(--navy);border-radius:12px',
  ],
  [
    'Judul bab|Chapter title',
    'Peralihan topik|Topic transitions',
    11,
    'grid-template-rows:auto 1fr',
    'grid-row:1;border-top:2px solid var(--coral);padding:6px 29px',
  ],
  [
    'Teks sorotan|Callout',
    'Penjelasan objek|Object labels',
    8,
    'grid-template-columns:62% 38%',
    'padding:8px clamp(4px,2vw,12px);border-radius:var(--button-radius);overflow-wrap:anywhere;background:var(--butter);color:var(--navy)',
  ],
]
const times = [
  [
    'b186a',
    'Bingkai kunci|Keyframes',
    'Tiga posisi kunci membentuk lintasan judul.|Three key poses shape the title trajectory.',
    '[{transform:"translateX(-120px)"},{transform:"translateY(-34px)"},{transform:"translateX(30px)"}]',
  ],
  [
    'b187a',
    'Interpolasi|Tweening',
    'Ukuran dan sudut berubah di antara dua nilai.|Scale and angle interpolate between two values.',
    '[{transform:"scale(.45) rotate(-18deg)"},{transform:"scale(1.05) rotate(0)"}]',
  ],
  [
    'b190a',
    'Gerak patah-patah|Stop motion',
    'Ilustrasi berpindah dalam enam langkah dengan jeda.|The illustration moves in six held steps.',
    '[{transform:"translateX(-63px) rotate(-15deg)"},{transform:"translateX(52px) rotate(22deg)"}]',
    'steps(6)',
    'art',
  ],
  [
    'b130a',
    'Awal di tengah|Negative delay',
    'Animasi sudah berjalan saat teks pertama kali terlihat.|The title starts partway through its animation.',
    '[{transform:"translateY(100px)"},{transform:"translateY(-45px)"}]',
    'ease-out',
    'text',
    -310,
  ],
  [
    'b157b',
    'Rangkaian gerak|Motion chaining',
    'Judul mengikuti akhir gerak ilustrasi.|The title follows the end of the illustration movement.',
    '[{transform:"translateY(41px) scale(.66)"},{transform:"translateY(0) scale(1)"}]',
    'ease-out',
    'chain',
  ],
  [
    'b132g',
    'Percepatan waktu|Speed ramp',
    'Gerak melambat sebelum melaju di akhir.|The move slows down before a fast finish.',
    '[{transform:"translateX(-101px)"},{transform:"translateX(91px)"}]',
    'cubic-bezier(.08,.72,.9,.15)',
    'art',
  ],
  [
    'b133g',
    'Jeda tengah|Freeze frame',
    'Teks berhenti selama bagian tengah garis waktu.|The title holds through the middle of the timeline.',
    '[{transform:"translateY(-39px)"},{transform:"none",offset:.28},{transform:"none",offset:.72},{transform:"translateY(39px)"}]',
  ],
  [
    'b131g',
    'Putar balik|Time reversal',
    'Ilustrasi melaju lalu geraknya terbalik.|The illustration advances before the movement reverses.',
    '[{transform:"rotate(-24deg)"},{transform:"rotate(21deg)",offset:.65},{transform:"rotate(-8deg)"}]',
    'linear',
    'art',
  ],
  [
    'b207a',
    'Kulit bawang|Onion skinning',
    'Bayangan bingkai sebelumnya dan sesudahnya membantu memeriksa jarak.|Ghosts of adjacent frames reveal motion spacing.',
    '[{transform:"translateX(-79px)"},{transform:"translateX(79px)"}]',
    'linear',
    'onion',
  ],
  [
    'b154l',
    'Gerak paralel|Parallel motion',
    'Ilustrasi dan teks bergerak bersamaan dari sisi berlawanan.|The illustration and text travel simultaneously from opposite sides.',
    '[{transform:"translateX(-60px)"},{transform:"translateX(60px)"}]',
    'ease-in-out',
    'dual',
  ],
]
export const titles = lab(
  times,
  frames,
  (
    id,
    [title, why, keyframes, ease = 'linear', mode = 'text', delay = 0],
    [name, where, index, layout, style],
  ) =>
    scrubber(
      id,
      'waapi',
      'Web Animations API · Animation.currentTime',
      pair(title, name),
      where,
      'Posisi video|Playhead',
      why,
      '<div class="film"><div class="art">' +
        diagram(plates[index].slice(2)) +
        '</div><strong></strong></div><div class="ruler"></div>',
      (t) => `
 const art=stage.querySelector('.art'),text=stage.querySelector('strong')
 text.textContent='${pick(t, plates[index][0])}'
 const ruler=stage.querySelector('.ruler')
 const tracks=[]
 function track(node,duration,delay,direction='normal'){
   const animation=node.animate(${keyframes},{easing:'${ease}',duration,delay,direction,fill:'both'})
   animation.pause()
   tracks.push(animation)
 }
 ${
   mode === 'chain'
     ? 'track(art,500,0);track(text,500,500)'
     : mode === 'dual'
       ? 'track(art,1000,0);track(text,1000,0,"reverse")'
       : mode === 'onion'
         ? `for(const offset of [-160,160]){
   const copy=art.cloneNode(true)
   copy.style.cssText='position:absolute;opacity:.23;width:'+art.offsetWidth+'px;left:'+art.offsetLeft+'px;top:'+art.offsetTop+'px'
   art.after(copy)
   track(copy,1000,offset)
 }
 track(art,1000,0)`
         : 'track(' + mode + ',' + (1000 - delay) + ',' + delay + ')'
 }
 function render(p){
   ruler.style.transform='scaleX('+p+')'
   for(const animation of tracks)animation.currentTime=p*1000
 }
 destroy=()=>tracks.forEach(animation=>animation.cancel())
`,
      {
        component: 'timeline',
        topic: 'type',
        css:
          '.film{position:relative;width:95%;height:78%;display:grid;place-items:center;text-align:center;margin-bottom:10px;' +
          layout +
          '}.art{width:100%}.art svg{width:100%;max-height:min(141px,var(--scene-height) * .52);display:block}.film strong{font-size:clamp(1rem,4vw,1.45rem);' +
          style +
          '}.ruler{height:4px;background:var(--coral);position:absolute;bottom:7px;left:4%;width:92%;transform-origin:left}',
      },
    ),
)
