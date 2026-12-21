import { series, timeline } from './core.mjs'

const sequences = [
  [
    'Urutan baca|Reading order',
    'Gerakan mengikuti posisi setiap huruf dalam baris.|Motion follows the reading index of each character.',
    'i/(n-1)',
  ],
  [
    'Cermin tengah|Centre mirror',
    'Dua sisi teks bergerak berpasangan dari tengah.|Characters pair up from the centre.',
    'abs(2*i/(n-1)-1)',
  ],
  [
    'Batas kata|Word boundaries',
    'Satu kata bergerak utuh sebelum kata berikutnya.|Each word moves as a unit before the next.',
    'word/2',
  ],
  [
    'Vokal dan konsonan|Vowels and consonants',
    'Pisahkan bunyi vokal dari kelompok konsonan.|Separate vowels from the consonant group.',
    '/[AEIOU]/.test(ch)?0:1',
  ],
  [
    'Awal kata|Word initials',
    'Huruf pertama memandu sisa kata.|Initial letters lead the rest of each word.',
    'j===0?0:.6+.4*j/length',
  ],
  [
    'Selang-seling|Alternating letters',
    'Huruf ganjil dan genap bergerak sebagai dua lapisan.|Odd and even letters form two separate layers.',
    'i%2',
  ],
  [
    'Huruf berulang|Repeated letters',
    'Semua kemunculan huruf yang sama terhubung.|Repeating characters are linked to their first occurrence.',
    'letters.indexOf(ch)/(n-1)',
  ],
  [
    'Batas baris|Line boundaries',
    'Setiap baris memiliki urutan lokal yang dimulai lagi di tepi kiri.|Each line restarts the sequence at its left edge.',
    'j/(length-1)',
  ],
]
const groups = [
  [
    59,
    'Text Reveal',
    'Judul artikel yang terbagi menjadi beberapa baris|Multiline article headlines',
    [
      ['Tirai bawah|Bottom mask', 'clip("inset(0 0 "+(100*d)+"% 0)")'],
      [
        'Potongan diagonal|Diagonal wipe',
        'clip("polygon(0 0,"+(k*200)+"% 0,"+(k*200-100)+"% 100%,0 100%)")',
      ],
      ['Bukaan iris|Iris reveal', 'clip("circle("+(k*75)+"%)")'],
      ['Dari garis dasar|Baseline rise', 'move(0,d*105);el.parentElement.style.overflow="clip"'],
      ['Kabur menjadi tajam|Blur to focus', 's.filter="blur("+d*8+"px)";s.opacity=.24+.76*k'],
      ['Lebar jendela|Centre wipe', 'clip("inset(0 "+(d*50)+"%)")'],
      ['Jatuh ke baris|Line drop', 'move(0,-d*(110+word*24));s.opacity=k'],
      ['Penjajaran|Alignment', 'move(d*(n/2-i)*46,0);s.opacity=.3+.7*k'],
    ],
  ],
  [
    53,
    'Kinetic Typography',
    'Judul pada papan informasi|Departure board headings',
    [
      [
        'Engsel atas|Top hinge',
        's.transformOrigin="top";s.transform="perspective(170px) rotateX("+d*90+"deg)"',
      ],
      ['Putaran sisi|Side flip', 's.transform="perspective(140px) rotateY("+d*119+"deg)"'],
      ['Ayunan|Pendulum', 's.transformOrigin="50% -80%";s.transform="rotate("+sin(k*6)*d*60+"deg)"'],
      ['Roda ketik|Type wheel', 's.transform="rotate("+d*280+"deg) scale("+(1-d*.52)+")"'],
      [
        'Papan lipat|Split flap',
        's.transform="scaleY("+abs(cos(k*PI))+")";el.textContent=k<.5?String.fromCharCode(65+(i+7)%26):ch',
      ],
      [
        'Penghitung mekanis|Odometer',
        'el.textContent=k===1?ch:String.fromCharCode(65+(floor(k*10)+i)%26);move(0,(k*10%1-1)*d*75)',
      ],
      [
        'Tuts mesin|Typewriter keys',
        's.borderBottom=".06em solid";s.transform="translateY("+sin(PI*k)*26+"%) scale("+(.84+.16*k)+")"',
      ],
    ],
  ],
  [
    47,
    'Text Highlight',
    'Penanda bacaan|Reading guides',
    [
      [
        'Garis bawah|Underline',
        's.background="linear-gradient("+primary+","+primary+") left bottom / "+k*100+"% 8% no-repeat"',
      ],
      [
        'Blok penanda|Marker fill',
        'const edge=(1-k)*50+"%",end=(1+k)*50+"%";s.background="linear-gradient(white "+edge+","+paper+" "+edge+" "+end+",white "+end+"),linear-gradient(transparent "+edge+","+primary+" "+edge+" "+end+",transparent "+end+")";s.backgroundClip="text,border-box";s.color="transparent"',
      ],
      ['Kontur|Outline fill', 's.webkitTextStroke="1px "+primary;s.color="rgba(255,255,255,"+k+")"'],
      ['Bayangan cetak|Offset print', 's.textShadow=d*.14+"em "+d*.18+"em "+secondary'],
      [
        'Garis atas|Overline',
        's.background="linear-gradient("+secondary+","+secondary+") right top / "+k*100+"% 7% no-repeat";s.color=k>.5?primary:"white"',
      ],
      [
        'Pita tinta|Ink sweep',
        's.backgroundImage="linear-gradient(90deg,"+primary+" "+k*100+"%,white "+k*100+"%)";s.backgroundClip="text";s.color="transparent"',
      ],
    ],
  ],
  [
    57,
    'Text Replacement',
    'Koreksi judul|Headline corrections',
    [
      [
        'Coret lalu ganti|Strike and replace',
        'edit();s.textDecoration=k>.16&&k<.55?"line-through":"none"',
      ],
      ['Sisipan|Insertion', 'edit();s.transform="scaleX("+abs(1-2*k)+")"'],
      ['Hapus dan ketik|Delete and type', 'edit();s.visibility=k>.21&&k<.54?"hidden":"visible"'],
      ['Pindah baris|Line swap', 'edit();move(0,k<.5?-k*142:d*142);s.opacity=abs(1-2*k)'],
      [
        'Koreksi warna|Proofreading marks',
        'edit();s.color=k<.5?secondary:primary;s.borderBottom=k<.5?"2px dotted":"2px solid"',
      ],
      ['Tukar sisi|Horizontal swap', 'edit();move(k<.5?-k*96:d*96,0);s.opacity=.24+.76*abs(1-2*k)'],
      [
        'Suntingan berlapis|Overprint',
        'edit();s.textShadow="0 "+sin(k*PI)*.25+"em "+secondary;s.fontWeight=300+floor(500*k)',
      ],
      [
        'Balik halaman|Page turn',
        'edit();s.transform="perspective(160px) rotateY("+(k<.5?k:-d)*180+"deg)"',
      ],
    ],
  ],
  [
    46,
    'Variable Font Animation',
    'Penekanan judul responsif|Responsive headline emphasis',
    [
      ['Tebal bertahap|Weight ramp', 's.fontWeight=200+600*k'],
      [
        'Aksen bergerak|Weight pulse',
        's.fontWeight=300+500*sin(k*PI);s.color=k>.2&&k<.8?primary:"white"',
      ],
      ['Kontras terbalik|Reverse contrast', 's.fontWeight=800-580*k;s.webkitTextStroke=d*.035+"em"'],
      ['Huruf melebar|Width expansion', 's.fontWeight=240+520*k;s.transform="scaleX("+(.34+.66*k)+")"'],
      ['Judul miring|Oblique emphasis', 's.fontWeight=250+550*k;s.transform="skewX("+(d*24)+"deg)"'],
      [
        'Optik vertikal|Vertical stress',
        's.fontWeight=300+500*k;s.transformOrigin="bottom";s.transform="scaleY("+(.42+.58*k)+")"',
      ],
    ],
  ],
  [
    54,
    'Text on a Path',
    'Logo editorial dan sampul|Editorial marks and covers',
    [
      ['Busur|Arc', 'move(0,82*d*(z*z-.45));s.rotate=z*d*27+"deg"'],
      ['Gelombang|Sine wave', 'move(0,40*d*sin(i*1.6));s.rotate=d*20*cos(i*1.6)+"deg"'],
      ['Tangga|Stepped baseline', 'move(0,(floor(j/2)-1)*d*32)'],
      ['Putaran spiral|Spiral', 'move(cos(i*2)*d*54,sin(i*2)*d*54);s.rotate=d*90+"deg"'],
      ['Lipatan|Chevron', 'move(0,(abs(z)-.55)*d*84);s.rotate=(z<0?-1:1)*d*26+"deg"'],
      ['Jalur miring|Diagonal path', 'move(0,z*d*45);s.rotate=d*16+"deg"'],
      ['Simpul ganda|Figure eight', 'move(sin(z*PI)*d*60,sin(z*TAU)*d*40)'],
    ],
  ],
]
export const type = series({
  key: 'R2',
  meta: 'd type text view',
  groups,
  actions: sequences,
  instruction:
    'Geser untuk melihat huruf yang bergerak bersama.|Scrub to see which letters move together.',
  risk: 'Gerakan per huruf dapat memecah alur baca pada paragraf.|Letter motion can interrupt reading in paragraphs.',
  alternative: 'Pertahankan teks utuh pada keadaan akhir.|Keep the complete text in its final state.',
  render: ({ t, f, act, g }) => {
    const words = t(['PAGI', 'JADI', 'CERAH'], ['DAWN', 'OVER', 'WATER'])
    const before = t('SOREKIANREDUP', 'DUSKINTOSTORM')
    return timeline(t, {
      body: `<h1 aria-label="${words.join(' ')}">${words.map((w) => `<span aria-hidden="true">${Array.from(w, (ch) => `<b><i>${ch}</i></b>`).join('')}</span>`).join('')}</h1>`,
      css: `h1{font:800 clamp(2.2rem,13cqi,4.8rem)/1.06 var(--display);text-align:center;padding:.1em;margin:0}h1 span{display:flex;justify-content:center}b{display:inline-grid;place-items:center;width:.84em}i{font-style:normal;display:block;white-space:pre}`,
      js: `const {abs,cos,sin,floor,PI}=Math,TAU=PI*2
const primary=getComputedStyle(scene).getPropertyValue('--signal'),secondary=getComputedStyle(scene).getPropertyValue('--second'),paper=getComputedStyle(scene).getPropertyValue('--stage')
const glyphs=all('i'),letters=glyphs.map(el=>el.textContent),n=letters.length
const rows=all('h1 span')
function draw(p){let i=0
 rows.forEach((row,word)=>{const length=row.children.length
 Array.from(row.children).forEach((box,j)=>{
 const el=glyphs[i],ch=letters[i],s=el.style,z=2*j/(length-1)-1
 const offset=${act[2]}
 const k=clamp((p-offset*.61)/.39),d=1-k
 const move=(x,y)=>s.transform='translate('+x+'%,'+y+'%)',clip=value=>s.clipPath=value
 ${g === 3 ? `const edit=()=>el.textContent=k<.5?'${before}'[i]:ch` : ''}
 ${f[1]}
 i++})})}`,
    })
  },
})
