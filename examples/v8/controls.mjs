import { lesson, action, range } from './lesson.mjs'

export const controls = [
  lesson(
    30,
    'Hold to Confirm',
    'c button button press',
    [
      'Tahan untuk konfirmasi|Hold to confirm',
      'Tahan satu detik dengan jari, spasi atau Enter. Lepaskan lebih awal atau pindah fokus untuk batal.|Hold for one second by touch, Space or Enter. Release early or move focus to cancel.',
      'Konfirmasi pengarsipan satu berkas|Single-file archive confirmation',
      'Kontrol memeriksa durasi dan fokus sebelum mengarsipkan berkas simulasi.|The control checks duration and focus before archiving the sample file.',
      'Tidak semua pengguna dapat menahan tombol.|Some people cannot hold a control.',
      'Tawarkan konfirmasi dua langkah atau urungkan.|Offer two-step confirmation or undo.',
    ],
    (t) => ({
      body: `<div><b>${t('Sketsa', 'Sketch')}.svg</b><button id="hold">${t('Tahan 1 detik', 'Hold for 1 second')}</button><progress max="100" value="0" aria-label="${t('Durasi', 'Duration')}"></progress><output></output></div>`,
      controls: action(t('Atur ulang', 'Reset')),
      css: `.scene div{display:grid;justify-items:center;gap:.9rem}progress{width:100%;accent-color:var(--accent)}output{min-height:1.5em}#hold{user-select:none;touch-action:none}`,
      js: `const hold=one('#hold'),meter=one('progress'),status=one('output')
 let active='',raf,archived=false
 function cancel(){if(!active)return;active='';cancelAnimationFrame(raf);meter.value=0;status.textContent='${t('Dibatalkan', 'Cancelled')}'}
 function start(source){
 if(active||archived)return;active=source;hold.focus();const begin=performance.now()
 status.textContent='${t('Tahan…', 'Keep holding…')}'
 function update(now){
 if(!active)return
 if(document.activeElement!==hold||document.hidden){cancel();return}
 if(!reduce.matches)meter.value=(now-begin)/10
 if(now-begin<1000){raf=requestAnimationFrame(update);return}
 archived=true;active='';meter.value=100;status.textContent='${t('Diarsipkan', 'Archived')}';hold.setAttribute('aria-disabled','true')}
 raf=requestAnimationFrame(update)}
 hold.onpointerdown=e=>{if(e.button||!e.isPrimary||active)return;hold.setPointerCapture(e.pointerId);start('pointer')}
 hold.onpointerup=hold.onpointercancel=hold.onlostpointercapture=()=>{if(active==='pointer')cancel()}
 hold.onkeydown=e=>{if(e.key==='Escape')cancel();if([' ','Enter'].includes(e.key)){e.preventDefault();if(!e.repeat)start(e.key)}}
 hold.onkeyup=e=>{if(active===e.key)cancel()}
 hold.onblur=cancel;addEventListener('blur',cancel);document.addEventListener('visibilitychange',cancel)
 one('#action').onclick=()=>{cancel();meter.value=0;archived=false;hold.removeAttribute('aria-disabled');status.textContent='';hold.focus()}`,
    }),
  ),
  lesson(
    31,
    'Priority Navigation',
    'h navigation navigation input',
    [
      'Menu menyesuaikan lebar|Navigation adjusts to available width',
      'Fokuskan menu terakhir dan perkecil jendela, atau geser lebar bilah.|Focus the last item and narrow the window, or adjust the toolbar width.',
      'Bilah alat editor|Editor toolbars',
      'Tombol yang dipindah tetap sama. Menu tambahan terbuka jika tombol itu sedang difokuskan.|The same button moves. Overflow opens if that control has focus.',
      'Jangan sembunyikan satu-satunya jalur keluar.|Keep the only exit visible.',
      'Biarkan bilah membungkus ke baris baru.|Let the toolbar wrap.',
    ],
    (t) => ({
      light: true,
      body: `<nav aria-label="${t('Alat', 'Tools')}"><div id="bar">${[t('Foto', 'Photo'), t('Edit', 'Edit'), t('Teks', 'Text'), t('Efek', 'Effects')].map((n, i) => action(n, 't' + i)).join('')}<button id="more" aria-controls="extra" aria-expanded="false">${t('Lainnya', 'More')}</button></div><div id="extra" hidden></div></nav><output></output>`,
      controls: range(t('Lebar bilah', 'Toolbar width'), 100),
      css: `nav{width:94%;padding:.5rem;border:1px solid var(--line);border-radius:16px;margin:1rem 0}#bar,#extra:not([hidden]){display:flex;gap:6px;flex-wrap:wrap}nav button{padding:.4rem .65rem;font-size:.875rem}#extra{margin-top:.5rem;border-top:1px solid var(--line);padding-top:.6rem}output{min-height:2rem}`,
      js: `const nav=one('nav'),bar=one('#bar'),extra=one('#extra'),more=one('#more'),level=one('#level'),items=all('#bar button:not(#more)')
 function open(flag){extra.hidden=!flag;more.setAttribute('aria-expanded',String(flag))}
 more.onclick=()=>open(extra.hidden)
 function arrange(){
 const focus=document.activeElement,expanded=!extra.hidden
 more.hidden=false;items.forEach(b=>bar.insertBefore(b,more))
 const widths=items.map(b=>b.getBoundingClientRect().width+6)
 const sum=widths.reduce((a,b)=>a+b,0)-6
 let room=bar.clientWidth-(sum>bar.clientWidth?more.offsetWidth+6:0)
 items.forEach((b,i)=>{room-=widths[i]-(i===items.length-1?6:0);if(room<0)extra.append(b)})
 more.hidden=!extra.childElementCount
 open(!more.hidden&&(expanded||extra.contains(focus)))
 if(items.includes(focus))focus.focus({preventScroll:true})
 if(more.hidden&&focus===more)items.at(-1).focus()}
 items.forEach(b=>b.onclick=()=>{one('output').textContent=b.textContent+' ✓';items.forEach(k=>k.setAttribute('aria-pressed',String(b===k)))})
 nav.onkeydown=e=>{if(e.key==='Escape'&&!extra.hidden){open(false);more.focus()}}
 level.oninput=()=>nav.style.width='clamp(9rem,'+(34+.6*level.valueAsNumber)+'%,94%)'
 const observer=new ResizeObserver(arrange);observer.observe(bar);document.fonts.ready.then(arrange)
 addEventListener('pagehide',()=>observer.disconnect())`,
    }),
  ),
  lesson(
    32,
    'List to Detail',
    'h navigation list press navigate',
    [
      'Kembali ke item setelah urutan berubah|Return to an item after reordering',
      'Buka item, balik urutan, lalu kembali. Coba juga menghapus item simulasi.|Open a row, reverse the order and return. Try removing a sample row too.',
      'Katalog dengan perubahan langsung|Live catalogues',
      'Identitas item memulihkan fokus. Jika item terhapus, tetangga terdekat menerima fokus.|Identity restores focus. The nearest neighbour receives focus if the row was removed.',
      'Jangan hanya mengingat posisi gulir.|Do not rely on scroll position alone.',
      'Pertahankan daftar di samping detail.|Keep the list beside the detail.',
    ],
    (t) => ({
      light: true,
      body: `<div id="list"></div><section hidden><h1 tabindex="-1"></h1><div class="tools">${action(t('Balik urutan', 'Reverse order'), 'sort')}${action(t('Hapus', 'Remove'), 'remove')}${action(t('Kembali', 'Back'), 'back')}</div><output></output></section>`,
      controls: action(t('Pulihkan daftar', 'Restore list')),
      css: `#list:not([hidden]){display:grid;width:86%;gap:.55rem;padding-block:1rem}#list button{text-align:left}section{text-align:center;padding:1rem}output{display:block;margin-top:1rem;font-size:.875rem}`,
      js: `const names=${JSON.stringify(t(['Fajar', 'Siang', 'Senja'], ['Dawn', 'Noon', 'Dusk']))},list=one('#list'),detail=one('section')
 let rows,active
 function order(){one('output').textContent=rows.map(b=>b.textContent).join(' / ')}
 function show(button){active=button;one('h1').textContent=button.textContent;list.hidden=true;detail.hidden=false;order();one('h1').focus()}
 function back(remove){let next=active
 if(remove){const index=rows.indexOf(active);rows.splice(index,1);next=rows[index]||rows.at(-1)}
 detail.hidden=true;list.hidden=false;list.replaceChildren(...rows);if(!rows.length)list.textContent='${t('Daftar kosong. Pulihkan untuk mencoba lagi.', 'No items. Restore the list to try again.')}';(next||one('#action')).focus()}
 function reset(){rows=names.map((n,i)=>{const b=document.createElement('button');b.textContent='0'+(i+1)+' · '+n;b.onclick=()=>show(b);return b})
 list.hidden=false;detail.hidden=true;list.replaceChildren(...rows)}
 one('#sort').onclick=()=>{rows.reverse();order()}
 one('#remove').onclick=()=>back(true);one('#back').onclick=()=>back(false)
 one('#action').onclick=reset;document.onkeydown=e=>{if(!detail.hidden&&e.key==='Escape'){e.preventDefault();back(false)}};reset()`,
    }),
  ),
  lesson(
    33,
    'Dockable Panels',
    'g layout panel press',
    [
      'Panel kembali ke ruang kosong|Dock a panel in a free slot',
      'Lepas panel, tutup tetangganya lalu pasang kembali.|Undock the panel, close its neighbour and dock it again.',
      'Panel peralatan aplikasi desain|Design app tool panels',
      'Panel memilih ruang kosong paling awal tanpa menimpa panel lain.|The panel fills the earliest gap without overwriting another panel.',
      'Hindari mengubah posisi panel yang sedang diedit.|Avoid moving a panel during editing.',
      'Sediakan susunan tetap dan tombol pemulihan.|Use a fixed layout with reset.',
    ],
    (t) => ({
      body: `<div class="slots"><div><b>${t('Warna', 'Colour')}</b></div><div><b id="layer">${t('Lapisan', 'Layers')}</b></div><div><b>${t('Kuas', 'Brush')}</b></div></div><aside></aside><output></output>`,
      controls: `<div class="tools">${action(t('Lepas', 'Undock'))}${action(t('Tutup warna', 'Close colour'), 'close')}${action(t('Atur ulang', 'Reset'), 'reset')}</div>`,
      css: `.slots{display:grid;grid-template-columns:repeat(3,1fr);gap:.5rem;width:94%;margin-top:.6rem}.slots div,aside{min-height:4rem;border:1px dashed var(--contour-edge);border-radius:12px}b{display:grid;place-items:center;text-align:center;min-height:4rem;color:var(--ink);background:var(--signal);border-radius:12px;font-size:clamp(.8rem,4cqi,1rem)}aside{width:52%;border-color:transparent}#layer{background:var(--second)}output{font-size:.9rem}`,
      js: `const slots=all('.slots div'),floating=one('aside'),layer=one('#layer'),colour=one('.slots b'),button=one('#action')
 function dock(target){target.append(layer);const free=target===floating
 button.textContent=free?'${t('Pasang', 'Dock')}':'${t('Lepas', 'Undock')}'
 one('output').textContent=free?'${t('Panel bebas', 'Floating panel')}':'${t('Posisi', 'Slot')} '+(slots.indexOf(target)+1)}
 button.onclick=()=>dock(floating.contains(layer)?slots.find(s=>!s.firstChild):floating)
 one('#close').onclick=()=>{colour.remove();one('#close').disabled=true;button.focus()}
 one('#reset').onclick=()=>{dock(slots[1]);slots[0].append(colour);one('#close').disabled=false};dock(slots[1])`,
    }),
  ),
]
