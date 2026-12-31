import { study } from './study.mjs'

export const markers = [
  // DT01
  study({
    id: 'l136a',
    component: 'chart',
    topic: 'data',
    trigger: 'press',
    goal: 'compare',
    where: 'Analisis penjualan|Sales analysis',
    title: 'Identitas batang saat urutan berubah|Keyed Bar Entry and Exit',
    task: 'Bandingkan penjualan dua pekan dan ikuti label Kopi.|Compare two sales weeks and follow Coffee.',
    benefit:
      'Kunci produk mengikat angka dan label ke batang yang sama.|Product keys tie numbers and labels to the same bar.',
    risk: 'Menggunakan nomor baris dapat menukar identitas produk ketika urutan berubah.|Row numbers can swap product identities when sorting.',
    alternative:
      'Sediakan daftar angka berlabel dengan skala tetap.|Keep a labeled list with a fixed scale.',
    result:
      'Kopi bergerak dari 82 ke 47. Teh keluar, Cokelat masuk dan Susu naik ke posisi teratas.|Coffee moves from 82 to 47. Tea exits, Cocoa enters and Milk rises to first place.',
    aliases: 'data join enter update exit bar chart',
    make: (t) => ({
      html: `<main class="panel stack"><button id="go">${t('Ganti pekan', 'Switch week')}</button><h2 role="status">${t('Pekan', 'Week')} 1</h2><ol></ol></main>`,
      css: `ol{list-style:none;margin:0;padding:0;position:relative}li{display:grid;grid-template-columns:4rem 1fr 2rem;gap:.5rem;align-items:center;min-height:2.9rem;font-variant-numeric:tabular-nums}svg{width:100%;height:1.2rem;background:var(--canvas)}rect{fill:var(--ink);transform-origin:left;transition:width .42s}h2{font-size:1rem;margin:0}`,
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const names=["${t('Kopi', 'Coffee')}","${t('Teh', 'Tea')}","${t('Susu', 'Milk')}","${t('Cokelat', 'Cocoa')}"]
const sales=[[[0,82],[1,70],[2,46]],[[2,92],[3,64],[0,47]]]
const chart=one("ol"),cache=new Map()
let week=0
function render(){
 const previous=new Map([...cache].map(([key,el])=>[key,el.offsetTop]))
 const points=sales[week]
 for(const [key,row] of cache){
   if(points.some(([id])=>id===key))continue
   cache.delete(key)
   row.setAttribute("aria-hidden","true")
   row.style.cssText="position:absolute;width:100%;top:"+previous.get(key)+"px"
   if(reduce.matches) row.remove()
   else row.animate([{opacity:1},{opacity:0}],{duration:145}).finished.then(()=>row.remove())
 }
 for(const [key,n] of points){
   const row=cache.get(key)||document.createElement("li")
   if(!cache.has(key)){
    row.innerHTML='<span></span><svg viewBox="0 0 100 16" preserveAspectRatio="none" aria-hidden="true"><rect height="16"/></svg><b></b>'
    row.firstChild.textContent=names[key]
    cache.set(key,row)
   }
   chart.append(row)
   const bar=row.querySelector("rect")
   bar.setAttribute("width",n)
   row.lastElementChild.textContent=n
   if(!previous.size||reduce.matches)continue
   if(previous.has(key)){
     row.getAnimations().forEach(a=>a.cancel())
     row.animate([{transform:"translateY("+(previous.get(key)-row.offsetTop)+"px)"},{transform:"none"}],{duration:390,easing:"ease-out"})
   }else bar.animate([{transform:"scaleX(0)"},{transform:"none"}],{duration:390})
 }
 statusLine.textContent="${t('Pekan', 'Week')} "+(week+1)
}
go.onclick=()=>{week=1-week;render()}
render()`,
    }),
  }),
  // NV01
  study({
    id: 'c65a',
    component: 'navigation',
    topic: 'navigation',
    trigger: 'press',
    goal: 'navigate',
    where: 'Tab dokumentasi|Documentation tabs',
    title: 'Penanda tab mengikuti panjang label|Active Tab Width Match',
    task: 'Pilih tab, lalu ganti bahasa label dan perhatikan garis penanda.|Select a tab and switch the label language. Watch the indicator line.',
    benefit:
      'Garis yang sejajar dengan label memperjelas bagian aktif.|An aligned underline makes the current pane unambiguous.',
    risk: 'Lebar tetap bisa menyasar tab lain setelah font atau bahasa berubah.|A fixed width can point at the wrong tab after a language or font change.',
    alternative:
      'Gunakan batas bawah pada setiap tab terpilih.|Use a bottom border on the selected tab.',
    result:
      'Garis mengikuti lebar tab saat bahasa berubah. Tombol panah memindahkan fokus tanpa mengubah pilihan.|The line follows the tab width after localization. Arrow keys move focus without changing selection.',
    aliases: 'garis mengikuti tab moving tab underline active indicator',
    make: (t) => ({
      html: `<main class="panel stack"><div class="stage"><div role="tablist" aria-label="${t('Topik', 'Topics')}"><button role="tab" id="a" aria-selected="true" aria-controls="pane">${t('Mulai', 'Start')}</button><button role="tab" id="b" tabindex="-1" aria-selected="false" aria-controls="pane">${t('Instalasi', 'Install')}</button><button role="tab" id="c" tabindex="-1" aria-selected="false" aria-controls="pane">API</button></div><i></i></div><div id="pane" role="tabpanel" aria-labelledby="a" tabindex="0"></div><button id="go">${t('Label Inggris', 'Indonesian labels')}</button></main>`,
      css: `.stage{position:relative;border-bottom:1px solid var(--line)}[role=tablist]{display:flex;flex-wrap:wrap;gap:.25rem}[role=tab]{background:white;color:var(--ink);font-size:.95rem;padding:.35rem .4rem}[aria-selected=true]{color:var(--ink);text-decoration-thickness:2px}i{position:absolute;left:0;top:0;background:var(--ink);height:3px;pointer-events:none}#pane{padding:.6rem 0;font-size:1.1rem}`,
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const go = document.getElementById("go");
const stage = document.querySelector(".stage");
const tabs=all("[role=tab]"),line=one("i"),panel=one("#pane")
const names=[["Mulai","Instalasi","API"],["Start","Install","API"]]
const hints=["${t('Pilih proyek untuk memulai.', 'Select a project to begin.')}","${t('Pasang dependensi lokal.', 'Install local dependencies.')}","GET /examples"]
let language=document.documentElement.lang==="id"?0:1
let active=0,effect
function measure(){
 const tab=tabs[active],x=tab.offsetLeft,y=tab.offsetTop+tab.offsetHeight-3
 const old=line.getBoundingClientRect(),parent=stage.getBoundingClientRect()
 effect?.cancel()
 line.style.width=tab.offsetWidth+"px"
 line.style.transform="translate("+x+"px,"+y+"px)"
 if(!reduce.matches&&old.width)effect=line.animate([{width:old.width+"px",transform:"translate("+(old.left-parent.left)+"px,"+(old.top-parent.top)+"px)"},{width:line.style.width,transform:line.style.transform}],{duration:260,easing:"ease-out"})
}
function select(index){
 active=index
 tabs.forEach((tab,i)=>{
   tab.setAttribute("aria-selected",String(i===index))
   tab.tabIndex=i===index?0:-1
 })
 panel.textContent=hints[index]
 panel.setAttribute("aria-labelledby",tabs[index].id)
 measure()
}
tabs.forEach((tab,i)=>{
 tab.onclick=()=>select(i)
 tab.onkeydown=e=>{
  const next={ArrowRight:(i+1)%3,ArrowLeft:(i+2)%3,Home:0,End:2}[e.key]
  if(next===undefined)return
  e.preventDefault()
  tabs[next].focus()
 }
})
go.onclick=()=>{
 language=1-language
 tabs.forEach((tab,i)=>{tab.textContent=names[language][i];tab.lang=language?"en":"id"})
 go.textContent=language?"${t('Label Indonesia', 'Indonesian labels')}":"${t('Label Inggris', 'English labels')}"
 measure()
}
select(0)
const observer=new ResizeObserver(measure)
tabs.forEach(tab=>observer.observe(tab))
observer.observe(stage)
document.fonts.ready.then(measure)`,
    }),
  }),
]
