import { series, objectStyle } from './core.mjs'
import { action, picture, paths } from '../lesson.mjs'

const menus = [
  [
    51,
    'Tab Navigation',
    'Panel alat penyunting|Editor panels',
    [
      'Rel kiri|Left rail',
      'Tab bawah|Bottom tabs',
      'Nomor dengan label aktif|Numbered active label',
      'Navigasi dua kolom|Two-column navigation',
      'Rel kanan|Right rail',
      'Tab atas|Top tabs',
      'Tab bertingkat|Stepped tabs',
    ],
  ],
  [
    57,
    'Hierarchical Navigation',
    'Album bertingkat|Nested albums',
    [
      'Pohon berkas|File tree',
      'Panel geser|Sliding panel',
      'Jalur halaman|Breadcrumbs',
      'Induk di samping|Adjacent parent',
      'Menu melayang|Flyout',
      'Panel bertumpuk|Panel stack',
      'Daftar menjorok|Indented list',
      'Menu lipat|Folding menu',
    ],
  ],
  [
    43,
    'Pagination',
    'Penelusuran halaman|Page browsing',
    [
      'Penanda garis|Line marker',
      'Garis kemajuan|Progress track',
      'Halaman aktif membesar|Expanded page',
      'Pita halaman|Page strip',
      'Rel vertikal|Vertical index',
      'Nomor berbingkai|Outlined number',
    ],
  ],
  [
    48,
    'Spatial Navigation',
    'Navigasi bidang sentuh|Touch surfaces',
    [
      'Menu radial|Radial menu',
      'Busur|Arc menu',
      'Jalur diagonal|Diagonal path',
      'Sudut bidang|Corner targets',
      'Kisi 2 × 2|2 × 2 grid',
      'Tangga terbalik|Descending steps',
    ],
  ],
  [
    46,
    'Context Menu',
    'Tindakan foto terpilih|Selected photo actions',
    [
      'Bilah pilihan|Selection toolbar',
      'Menu kanan|Right menu',
      'Palet tengah|Centred palette',
      'Lembar bawah|Bottom sheet',
      'Panel kiri|Left panel',
      'Bilah mengambang|Floating toolbar',
    ],
  ],
  [
    52,
    'Command Palette',
    'Pencarian fungsi editor|Editor command search',
    [
      'Awalan|Prefix match',
      'Kecocokan bebas|Substring match',
      'Huruf akhir|Suffix match',
      'Urutan karakter|Subsequence match',
      'Hasil terakhir|Reverse results',
      'Terpendek dahulu|Shortest first',
      'Panjang judul|Longest first',
    ],
  ],
]
const modes = [
  [
    'Jelajahi langsung|Direct selection',
    'Buka tujuan lalu kembali ke pilihan sebelumnya.|Open a destination and step back to the previous one.',
    'active=i',
  ],
  [
    'Konfirmasi tujuan|Confirm selection',
    'Pilih dahulu, lalu konfirmasikan perpindahan.|Choose a destination and confirm before moving.',
    'if(candidate===i){active=i;candidate=-1}else candidate=i',
  ],
  [
    'Sematkan pembanding|Pin comparison',
    'Pertahankan tujuan awal sambil membandingkan pilihan baru.|Keep the starting destination visible beside a new one.',
    'pinned=0;active=i',
  ],
  [
    'Terakhir dibuka|Most recent first',
    'Tujuan yang dibuka berpindah ke awal daftar.|The most recently opened destination moves to the front.',
    'active=i;order=[i,...order.filter(k=>k!==i)]',
  ],
  [
    'Dua tujuan terakhir|Two most recent',
    'Bandingkan tujuan terakhir dengan tujuan tepat sebelumnya.|Compare consecutive destinations.',
    'pinned=active;active=i',
  ],
  [
    'Keluarkan pilihan|Remove selection',
    'Pindahkan fokus ke tetangga setelah mengeluarkan tujuan.|Move focus to a neighbour after removing a destination.',
    'if(order.length>1){const n=order.indexOf(i);order.splice(n,1);active=order[Math.min(n,order.length-1)]}',
  ],
  [
    'Jalur kunjungan|Visited trail',
    'Tandai setiap tujuan yang sudah dikunjungi.|Mark each visited destination.',
    'active=i;visited.add(i)',
  ],
  [
    'Urutan manual|Manual ordering',
    'Pilih dua tujuan untuk menukar posisinya.|Select two destinations to swap their positions.',
    'if(candidate<0)candidate=i;else{const x=order.indexOf(candidate),y=order.indexOf(i);order[x]=i;order[y]=candidate;candidate=-1;active=i}',
  ],
]
const spatial = [
  [
    [50, 13],
    [84, 50],
    [50, 87],
    [16, 50],
  ],
  [
    [13, 68],
    [35, 30],
    [65, 30],
    [87, 68],
  ],
  [
    [14, 17],
    [38, 39],
    [62, 61],
    [86, 83],
  ],
  [
    [14, 16],
    [86, 16],
    [86, 84],
    [14, 84],
  ],
  [
    [27, 30],
    [73, 30],
    [27, 70],
    [73, 70],
  ],
  [
    [86, 19],
    [62, 42],
    [38, 65],
    [14, 87],
  ],
]
const designs = [
  [
    '.board{flex-direction:row}.board nav{flex-direction:column}.board article{flex:1}',
    '.board{flex-direction:column-reverse}',
    'nav button:not([aria-pressed=true]) .label{display:none}',
    'nav{display:grid;grid-template-columns:1fr 1fr}',
    '.board{flex-direction:row-reverse}nav{flex-direction:column}article{flex:1}',
    'nav{border-bottom:2px solid var(--line);padding-bottom:.55rem}',
    'nav button:nth-child(even){translate:0 .7rem}nav{margin-bottom:.7rem}',
  ],
  [
    'nav{flex-direction:column;border-inline-start:2px solid var(--accent);padding-left:1rem}',
    'nav{animation:slide .34s var(--ease-out);align-self:start;max-width:74%}',
    'nav{border-bottom:2px solid var(--accent);padding-bottom:.5rem}',
    '.board{flex-direction:row}nav{flex-direction:column}article{flex:1}',
    'nav{background:var(--line);padding:.7rem;border-radius:12px}',
    'nav{display:grid;grid-template-columns:1fr 1fr}',
    'nav{flex-direction:column;align-items:flex-start}nav button:nth-child(2){margin-left:1rem}nav button:nth-child(3){margin-left:2rem}',
    'nav{transform-origin:top;animation:fold .36s var(--ease-out);display:grid;grid-template-columns:1fr 1fr;gap:0}nav button{border-radius:4px}',
  ],
  [
    'nav button[aria-pressed=true]{border-bottom:5px double white}',
    'nav{padding-bottom:.6rem;background:linear-gradient(var(--accent),var(--accent)) left bottom/var(--pct) 5px no-repeat}',
    'nav button[aria-pressed=true]{flex:2}',
    'nav{gap:0}nav button{border-radius:0}',
    '.board{flex-direction:row}nav{flex-direction:column}article{flex:1}',
    'nav button[aria-pressed=true]{outline:2px solid var(--ink);outline-offset:2px}',
  ],
  ['', '', '', '', '', ''],
  [
    'nav{background:var(--line);padding:.5rem;border-radius:14px}',
    '.board{flex-direction:row-reverse}nav{flex-direction:column}article{flex:1}',
    'nav{display:grid;grid-template-columns:1fr 1fr}',
    '.board{flex-direction:column-reverse}nav{border-top:2px solid var(--accent);padding-top:.7rem}',
    '.board{flex-direction:row}nav{flex-direction:column}article{flex:1}',
    'nav{border:1px solid var(--accent);padding:.6rem;border-radius:30px}',
  ],
  Array(7).fill(
    'nav{flex-direction:column;align-items:stretch}nav button{text-align:start}.board article{min-height:3rem}',
  ),
]
export const navigation = series({
  key: 'R4',
  meta: 'h navigation navigation press navigate',
  groups: menus,
  actions: modes,
  instruction: (g, a) =>
    g === 5
      ? 'Ketik untuk menyaring tujuan.|Type to filter destinations.'
      : a === 1
        ? 'Tekan tujuan dua kali.|Activate a destination twice.'
        : 'Pilih nomor atau gunakan panah dan Enter.|Choose an item or use arrows and Enter.',
  risk: 'Pastikan tujuan yang aktif tetap dapat dikenali tanpa warna.|Keep the current destination identifiable without colour.',
  alternative:
    'Gunakan daftar tujuan berlabel dengan tombol kembali.|Use a labelled list with a back button.',
  render: ({ t, a, b, g, act }) => {
    const names =
      g === 4
        ? t(['Potong', 'Balik', 'Perbesar', 'Mono'], ['Crop', 'Flip', 'Zoom', 'Mono'])
        : g === 5
          ? t(
              ['Buka foto', 'Buka koleksi', 'Simpan foto', 'Ekspor'],
              ['Open photo', 'Open collection', 'Save photo', 'Export'],
            )
          : t(['Bukit', 'Laut', 'Kota', 'Hutan'], ['Hill', 'Sea', 'City', 'Forest'])
    return {
      light: true,
      assets: g === 4 ? ['ridge.webp'] : [],
      body: `<div class="board">${g === 5 ? `<label>${t('Cari tujuan', 'Find a destination')}<input id="query" type="search" autocomplete="off"></label>` : ''}${g === 1 || g === 4 ? action(t('Buka menu', 'Open menu'), 'open') : ''}<nav aria-label="${t('Tujuan', 'Destinations')}">${names.map((name, i) => `<button id="n${i}" data-key="${i}" aria-label="${name}">${g === 2 || g === 3 ? i + 1 : g === 0 && b === 2 ? `${i + 1}<span class="label"> ${name}</span>` : name}</button>`).join('')}</nav><article>${g === 4 ? picture('ridge') : ''}<div class="selection" aria-hidden="true"></div><output></output></article></div>`,
      controls: `<div class="tools">${action(t('Kembali', 'Back'), 'back')}${action(t('Mulai ulang', 'Reset'), 'reset')}</div>`,
      css:
        objectStyle +
        `.board{width:95%;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:.9rem;padding-block:1rem}.board>*{max-width:100%;min-width:0}nav{display:flex;gap:.4rem;justify-content:center;flex-wrap:wrap}nav button{position:relative}.scene nav button{padding:.35rem .65rem}nav button[data-mark]::before{content:"• ";font-weight:800}nav button[data-pick]{outline:3px dashed var(--ink);outline-offset:1px}article{display:grid;justify-items:center;align-content:center;width:100%;min-height:5.2rem;background:white;color:var(--ink);outline:1px solid var(--line);outline-offset:-1px;border-radius:var(--field);overflow:hidden;position:relative}article img{width:100%;height:8rem}#query{min-width:0;min-height:44px;width:100%;font:inherit;border:1px solid var(--accent);border-radius:10px;padding:.4rem}.selection{display:flex;gap:.4rem;justify-content:center;align-items:end;width:95%;min-height:2.6rem;position:relative;background:white;padding:.3rem;align-self:end}.selection span{flex:1;display:grid;place-items:center;background:var(--second);color:var(--accent);font-weight:750;max-width:5rem;border-radius:6px;font-size:.8rem}.selection span:last-child{background:var(--accent);color:white}article output{position:relative;background:white;width:100%;padding:.5rem}label{width:96%}@keyframes slide{from{transform:translateX(15%);opacity:0}}@keyframes fold{from{transform:perspective(400px) rotateX(72deg)}}${g === 3 ? `nav{position:relative;width:min(100%,21rem);height:12rem}nav button{position:absolute;transform:translate(-50%,-50%);transition:top .25s,left .25s}` : designs[g][b]}`,
      js: `const nav=one('nav'),keys=all('nav button'),output=one('output'),names=${JSON.stringify(names)},opener=one('#open'),query=one('#query')
const snapshots=[],visited=new Set()
let active,candidate,pinned,order
function display(focus=-1){
 let visible=order.slice()
 ${
   g === 5
     ? `const needle=query.value.trim().toLowerCase()
 visible=visible.filter(i=>{const value=names[i].toLowerCase();return ${['value.startsWith(needle)', 'value.includes(needle)', 'value.endsWith(needle)', '[...value].reduce((n,ch)=>n+(needle[n]===ch?1:0),0)===needle.length', 'value.includes(needle)', 'value.includes(needle)', 'value.includes(needle)'][b]}})
 ${['', '', '', '', 'visible.reverse()', 'visible.sort((a,b)=>names[a].length-names[b].length)', 'visible.sort((a,b)=>names[b].length-names[a].length)'][b]}`
     : ''
 }
 ${g === 5 && a === 3 ? 'if(snapshots.length && visible.includes(active))visible=[active,...visible.filter(i=>i!==active)]' : ''}
 nav.replaceChildren(...visible.map(i=>keys[i]))
 nav.style.setProperty('--pct',((active+1)*25)+'%')
 visible.forEach((id,n)=>{const el=keys[id];el.setAttribute('aria-pressed',String(id===active));el.toggleAttribute('data-mark',visited.has(id));el.toggleAttribute('data-pick',candidate===id)
 ${g === 3 ? `const [x,y]=${JSON.stringify(spatial[b])}[n];el.style.left=x+'%';el.style.top=y+'%'` : ''}
 })
 const targets=!visible.length?[]:candidate>=0?[candidate]:${a === 6 ? '[...visited]' : 'pinned>=0?[pinned,active]:[active]'}
 one('.selection').replaceChildren(...targets.map(i=>{const el=document.createElement('span');el.style.height=(23+i*5)+'px';el.textContent=i+1;return el}))
 output.textContent=!visible.length?'${t('Tidak ditemukan', 'No results')}':candidate>=0?'${t('Dipilih', 'Selected')} · '+names[candidate]:${a === 6 ? '[...visited].map(i=>names[i]).join(" / ")' : '(pinned>=0?names[pinned]+" / ":"")+names[active]'}
 ${g === 4 ? `const img=one('img');img.style.transform=['scale(1.28) translateX(-9%)','scaleX(-1)','scale(1.8)','none'][active];img.style.filter=active===3?'grayscale(1)':'none'` : ''}
 one('#back').disabled=!snapshots.length
 if(focus>=0)(visible.includes(focus)?keys[focus]:visible.includes(active)?keys[active]:keys[visible[0]])?.focus({preventScroll:true})
}
function toggle(open){if(opener){nav.hidden=!open;opener.setAttribute('aria-expanded',String(open));opener.textContent=open?'${t('Tutup menu', 'Close menu')}':'${t('Buka menu', 'Open menu')}'}}
function reset(){active=0;order=[0,1,2,3];candidate=-1;pinned=-1;snapshots.length=0;visited.clear();${a === 6 ? 'visited.add(0);' : ''}if(query)query.value='';toggle(false);display()}
keys.forEach((key,i)=>key.onclick=()=>{
 snapshots.push([active,candidate,pinned,order.slice(),[...visited]])
 if(snapshots.length>32)snapshots.shift()
 ${act[2]}

 display(i)
})
one('#back').onclick=()=>{const prev=snapshots.pop();if(!prev)return;[active,candidate,pinned,order]=prev;visited.clear();prev[4].forEach(i=>visited.add(i));toggle(true);display(active)}
one('#reset').onclick=reset
if(opener)opener.onclick=()=>{toggle(nav.hidden);if(!nav.hidden)nav.querySelector('button').focus()}
if(query)query.oninput=()=>display()
nav.onkeydown=e=>{
 if(e.key==='Escape'&&opener){toggle(false);opener.focus();return}
 const list=Array.from(nav.children),i=list.indexOf(e.target)
 const dir={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key]
 if(!dir)return;e.preventDefault()
 const [dx,dy]=dir,box=e.target.getBoundingClientRect()
 let target,best=Infinity
 for(const key of list){const r=key.getBoundingClientRect(),x=r.left-box.left,y=r.top-box.top
 const forward=dx*x+dy*y,cost=forward+Math.abs(x*dy-y*dx)*2
 if(forward>1&&cost<best){best=cost;target=key}}
 ;(target||list[(i+dx+dy+list.length)%list.length]).focus()}
reset()`,
    }
  },
})

const layouts = [
  [
    35,
    'List to Detail',
    'Berkas proyek|Project files',
    [
      'Detail mengganti baris|Inline detail',
      'Panel samping|Side detail',
      'Tampilan tunggal|Single view',
      'Pratinjau atas|Top preview',
      'Detail bawah|Bottom preview',
      'Kartu bertumpuk|Stacked cards',
    ],
  ],
  [
    32,
    'Container Transform',
    'Panel yang berubah ukuran|Resizable panels',
    [
      'Kolom melebar|Expanding columns',
      'Judul menyusut|Compact headings',
      'Panel vertikal|Vertical pane',
      'Fokus tengah|Centre focus',
      'Kartu melebar|Wide card',
      'Rel menyempit|Collapsed rail',
    ],
  ],
  [
    26,
    'Nested Dialog',
    'Pemilihan di dialog|Dialog selection',
    [
      'Panel tengah|Centred modal',
      'Lembar bawah|Bottom sheet',
      'Laci samping|Side drawer',
      'Lembar atas|Top sheet',
      'Bingkai penuh|Full frame',
    ],
  ],
  [
    29,
    'Dockable Panels',
    'Panel kerja|Work panels',
    [
      'Tambat kiri|Left dock',
      'Tambat kanan|Right dock',
      'Tambat bawah|Bottom dock',
      'Tambat atas|Top dock',
      'Panel bebas|Floating pane',
    ],
  ],
  [
    26,
    'Scroll Restoration',
    'Pustaka yang berubah|Changing libraries',
    [
      'Baris tinggi|Tall rows',
      'Kisi miniatur|Thumbnail grid',
      'Rel foto|Photo rail',
      'Indeks ringkas|Compact index',
      'Daftar berkelompok|Grouped list',
    ],
  ],
]
const edits = [
  [
    'Urutan terbalik|Reverse list',
    'Balik urutan dan kembalikan fokus ke ID awal.|Reverse the list and return focus by ID.',
    'order.reverse()',
  ],
  [
    'Hapus pilihan|Remove current',
    'Hapus pilihan dan periksa fokus pada tetangga.|Remove the selection and check focus on a neighbour.',
    'if(order.length>1)order.splice(index,1)',
  ],
  [
    'Sematkan|Pin to top',
    'Pindahkan berkas terpilih ke awal.|Move the selected file to the top.',
    'order.splice(index,1);order.unshift(id)',
  ],
  [
    'Pindah ke akhir|Send to end',
    'Temukan berkas yang dipindahkan ke akhir.|Find the file moved to the end.',
    'order.splice(index,1);order.push(id)',
  ],
  [
    'Tambah sebelum|Insert before',
    'Sisipkan berkas sebelum pilihan dan pulihkan fokus.|Insert a predecessor and restore focus.',
    'if(order.length<12)order.splice(index,0,++next)',
  ],
  [
    'Perbesar tetangga|Expand neighbour',
    'Perbesar tetangga untuk menggeser posisi pilihan.|Expand the neighbouring file to shift the selection.',
    'expanded=order[(index+order.length-1)%order.length]',
  ],
]
const layoutsCSS = [
  [
    '.list{display:none}.selected{display:grid}',
    '.detail{grid-column:2;grid-row:1}.work{grid-template-columns:1fr 1fr}',
    '.work.open .list{display:none}',
    '.detail{order:-1}',
    '.detail{order:2}.open .list{max-height:7rem}',
    '.open .detail{position:absolute;inset:15%;z-index:1}',
  ],
  [
    '.open{grid-template-columns:2fr 3fr}',
    '.open .list button{padding:.3rem;font-size:.78rem}.open .list img{display:none}',
    '.open .list{display:flex;height:6rem}.open .list button{flex-direction:column;flex:1 0 4.5rem}',
    ' .open .list{opacity:.55}.open .detail{order:-1}',
    '.open .detail img{height:7rem}.open .list{height:4rem}',
    '.open{grid-template-columns:6rem 1fr}',
  ],
  ['', '', '', '', ''],
  [
    '.open{grid-template-columns:1fr 1fr}.detail{order:-1}',
    '.open{grid-template-columns:1fr 1fr}',
    '.open .list{height:6rem}',
    '.open .detail{order:-1}.open .list{height:6rem}',
    '.open .detail{position:absolute;inset:1rem 12% auto;z-index:2}',
  ],
  [
    '.list button{height:7rem}',
    '.list{grid-template-columns:1fr 1fr}',
    '.list{display:flex;overflow-x:auto}.list button{flex:0 0 70%}',
    '.list button img{display:none}',
    '.list button:nth-child(even){margin-bottom:1.4rem}',
  ],
]
export const panels = series({
  key: 'X2',
  meta: 'g layout panel press organize',
  groups: layouts,
  actions: edits,
  instruction: 'Pilih berkas lalu terapkan perubahan lokal.|Choose a file and apply the local edit.',
  risk: 'Mengembalikan koordinat lama saja bisa memindahkan fokus ke item lain.|Restoring only the old coordinates can focus an unrelated item.',
  alternative: 'Tampilkan daftar dan detail berdampingan.|Show the index and detail side by side.',
  render: ({ t, g, b, task, act }) => {
    const tag = g === 2 ? 'dialog' : 'div'
    return {
      light: true,
      assets: paths,
      body: `<div class="work"><div class="list"></div><${tag} class="detail" ${g === 2 ? 'aria-label="' + t('Detail', 'Detail') + '"' : 'hidden'}><img alt=""><strong></strong><div class="tools">${action(task, 'edit')}${action(t('Kembali', 'Back'), 'back')}</div></${tag}></div>${g === 2 ? `<dialog id="confirm" aria-label="${t('Konfirmasi', 'Confirm')}">${action(t('Terapkan', 'Apply'), 'apply')}${action(t('Batal', 'Cancel'), 'cancel')}</dialog>` : ''}`,
      controls: action(t('Pulihkan daftar', 'Restore list'), 'reset'),
      css:
        objectStyle +
        `.work{display:grid;width:96%;align-items:center;gap:.5rem;margin:1rem auto;position:relative}.list{display:grid;gap:.5rem;overflow:auto;max-height:14rem;min-width:0;padding:.5rem}.list button{display:flex;align-items:center;justify-content:center;gap:.5rem;border-radius:10px}.list img{width:3rem;height:2rem;border-radius:6px}.list button.large{min-height:9rem}.detail,dialog{background:white;color:var(--ink);border-radius:var(--field);border:none;outline:1px solid var(--line);padding:.7rem;max-width:96%;min-width:0}.detail:not([hidden]):not(dialog),dialog[open]{display:grid;justify-items:center;text-align:center;align-content:center;gap:.5rem;animation:panel .24s var(--ease-out)}.detail img{width:100%;height:4rem}.detail .tools button{padding:.3rem .5rem}dialog::backdrop{background:#095f9238}@keyframes panel{from{opacity:.35;transform:translateY(10px)}}${g === 0 && b === 0 ? '.open .list button:not(.selected){display:none}' : layoutsCSS[g][b]}${g === 2 ? 'dialog.detail{' + ['width:min(17rem,90%)', 'margin-bottom:0;width:100%', 'margin-right:0;width:55%;height:85%', 'margin-top:0;width:90%', 'width:95%;height:90%'][b] + '}' : ''}`,
      js: `const work=one('.work'),list=one('.list'),panel=one('.detail'),confirmBox=one('#confirm'),files=${JSON.stringify(paths)}
 let order,id,next,expanded
 function paint(){list.replaceChildren(...order.map(key=>{const button=document.createElement('button')
 button.id='item'+key;const img=new Image();img.src=files[key%3];img.alt='';button.append(img,'#'+key);button.classList.toggle('large',expanded===key)
 button.onclick=()=>openFile(key);return button}))}
 function openFile(key){id=key;work.classList.add('open')
 list.querySelectorAll('button').forEach(el=>el.classList.toggle('selected',el.id==='item'+key))
 one('.detail img').src=files[key%3];one('strong').textContent='#'+key
 ${g === 2 ? 'panel.showModal()' : 'panel.hidden=false'}
 one('#edit').focus({preventScroll:true})}
 function close(apply){const index=order.indexOf(id)
 if(apply){${act[2]}}
 work.classList.remove('open')
 ${g === 2 ? 'confirmBox.close();panel.close()' : 'panel.hidden=true'}
 paint()
 const focus=one('#item'+(order.includes(id)?id:order[Math.min(index,order.length-1)]))
 focus.focus({preventScroll:true});focus.scrollIntoView({block:'nearest',inline:'nearest'})}
 one('#back').onclick=()=>close(false)
 one('#edit').onclick=()=>${g === 2 ? 'confirmBox.showModal()' : 'close(true)'}
 ${
   g === 2
     ? `one('#apply').onclick=()=>close(true);one('#cancel').onclick=()=>confirmBox.close()
 panel.oncancel=e=>{e.preventDefault();close(false)}`
     : `document.onkeydown=e=>{if(e.key==='Escape'&&!panel.hidden)close(false)}`
 }
 function reset(){order=[1,2,3,4,5];next=5;expanded=0;work.classList.remove('open');${g === 2 ? 'panel.close()' : 'panel.hidden=true'};paint()}
 one('#reset').onclick=reset;reset()`,
    }
  },
})
