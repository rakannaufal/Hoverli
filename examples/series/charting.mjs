import { study } from './study.mjs'

export const charting = [
  // DT02
  study({
    id: 'l137a',
    component: 'chart',
    topic: 'data',
    trigger: 'press',
    goal: 'compare',
    where: 'Papan peringkat|Leaderboard',
    title: 'Peringkat stabil saat skor seri|Ranking Tie Break',
    task: 'Ganti ronde lalu perhatikan dua peserta dengan skor sama.|Switch rounds and follow the tied participants.',
    benefit:
      'Urutan sebelumnya memberi aturan yang mudah diikuti ketika skor seri.|Previous order makes ties predictable.',
    risk: 'Jangan menyiratkan bahwa salah satu peserta menang saat seri.|Do not imply a winner when the scores tie.',
    alternative: 'Tampilkan nomor peringkat sama pada skor seri.|Give equal scores the same rank.',
    result:
      'Biru dan Sagu mendapat 75 dan mempertahankan posisi relatif di bawah Pala.|Biru and Sagu both score 75 and stay in order below Pala.',
    aliases: 'ranking tie leaderboard bar race chart gsap',
    make: (t) => ({
      html: `<main class="panel stack"><button id="go">${t('Ganti ronde', 'Switch round')}</button><div class="stage"><p>Biru</p><p>Sagu</p><p>Pala</p></div><span role="status"></span></main>`,
      css: `p{margin:.4rem 0;position:relative;isolation:isolate;padding:.7rem;border-radius:.5rem;overflow:hidden;font-weight:bold;font-variant-numeric:tabular-nums}p:before{position:absolute;content:"";background:var(--line);z-index:-1;inset:0 auto 0 0;width:var(--width);transition:width .45s}`,
      engine: 'gsap',
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const all = selector => Array.from(document.querySelectorAll(selector));
const go = document.getElementById("go");
const stage = document.querySelector(".stage");
const statusLine = document.querySelector("[role=status]");
const names=["Biru","Sagu","Pala"]
const rounds=[[86,65,48],[75,75,94]]
const rows=all("p")
let round=0,move
function sort(){
 move?.progress(1)
 const scores=rounds[round]
 const positions=rows.map(el=>el.offsetTop)
 const order=all("p").map(el=>rows.indexOf(el)).sort((a,b)=>scores[b]-scores[a])
 for(const i of order){
  const rank=order.findIndex(key=>scores[key]===scores[i])+1
  const row=rows[i]
  row.textContent=rank+" · "+names[i]+" · "+scores[i]
  row.style.setProperty("--width",scores[i]+"%")
  stage.append(row)
 }
 if(!reduce.matches)move=gsap.from(rows,{y:i=>positions[i]-rows[i].offsetTop,duration:.52,ease:"power2.inOut"})
 statusLine.textContent="${t('Ronde', 'Round')} "+(round+1)
}
go.onclick=()=>{round=1-round;sort()}
sort()
reduce.onchange=()=>move?.progress(1)`,
    }),
  }),
  // DT03
  study({
    id: 'l138a',
    component: 'chart',
    topic: 'data',
    trigger: 'press',
    goal: 'explain',
    where: 'Laporan konsumsi|Consumption report',
    title: 'Sumbu berganti skala|Axis Scale Handoff',
    task: 'Beralih antara batas 50 dan 100 liter.|Switch the axis between 50 and 100 liters.',
    benefit:
      'Mengubah label bersama batang membedakan perubahan skala dari perubahan data.|Relabeling ticks along with bars separates a scale change from a data change.',
    risk: 'Sumbu tersembunyi membuat batang pendek terlihat seperti penurunan.|A hidden axis makes a shorter bar look like a decline.',
    alternative:
      'Pertahankan skala yang sama untuk perbandingan langsung.|Keep one axis for direct comparisons.',
    result:
      'Nilai tetap 20 dan 40 liter. Lebar kedua batang menjadi separuh saat batas naik dua kali.|Values remain 20 and 40 liters. Both bars halve in width as the maximum doubles.',
    aliases: 'axis scale ticks chart svg',
    make: (t) => ({
      html: `<main class="panel stack"><p>${t('Air pagi 20 L · Sore 40 L', 'Morning water 20 L · Evening 40 L')}</p><svg viewBox="0 0 310 150" aria-hidden="true"><path d="M25 10V114H285" stroke="#597088" fill="none"/><rect x="25" y="20" height="32" width="104"/><rect x="25" y="65" height="32" width="208"/><g text-anchor="middle"><text x="25" y="138">0</text><text x="155" y="138">25</text><text x="285" y="138">50</text></g></svg><button id="go" aria-pressed="false">${t('Skala', 'Scale')} 100 L</button></main>`,
      css: `svg{width:100%;font:18px var(--display);fill:var(--ink)}rect{fill:var(--ink);transition:width .45s}rect+rect{fill:var(--ink)}`,
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const all = selector => Array.from(document.querySelectorAll(selector));
const go = document.getElementById("go");
const ticks=all("text")
let wide=false
go.onclick=()=>{
 wide=!wide
 go.setAttribute("aria-pressed",String(wide))
 all("rect").forEach((bar,i)=>bar.setAttribute("width",(i+1)*(wide?52:104)))
 ticks.forEach((tick,i)=>{
  tick.textContent=String(i*(wide?50:25))
  if(!reduce.matches)tick.animate([{opacity:.1},{opacity:1}],{duration:450})
 })
}`,
    }),
  }),
  // DT04
  study({
    id: 'l128a',
    component: 'chart',
    topic: 'data',
    trigger: 'press',
    goal: 'explore',
    where: 'Alokasi biaya|Cost breakdown',
    title: 'Buka rincian alokasi biaya|Parent to Child Breakdown',
    task: 'Pilih Produksi untuk melihat bahan dan jasa. Tekan lagi untuk kembali.|Choose Production for materials and labor. Press again to return.',
    benefit:
      'Nilai induk tetap tersedia agar pengguna bisa memeriksa penjumlahan.|Keeping the parent value available makes totals easy to check.',
    risk: 'Mencampur nilai induk dan anak dalam satu total menghitung biaya dua kali.|Summing parent and child values double counts the cost.',
    alternative: 'Sediakan rincian bertingkat dalam daftar.|Offer a nested breakdown in a list.',
    result:
      'Produksi senilai 60 terbagi menjadi 36 dan 24. Anggaran total tetap 100.|Production of 60 splits into 36 and 24. The full budget remains 100.',
    aliases: 'drill down chart child parent budget',
    make: (t) => ({
      html: `<main class="panel stack"><h1>${t('Anggaran', 'Budget')} · 100</h1><button id="go" aria-expanded="false" aria-controls="breakdown">${t('Produksi', 'Production')} · 60</button><div id="breakdown" hidden><p>${t('Bahan', 'Materials')} · 36</p><p>${t('Jasa', 'Labor')} · 24</p></div><div class="bar" aria-hidden="true"><i></i><b></b></div><p>${t('Distribusi', 'Distribution')} · 40</p></main>`,
      css: `h1{font-size:1.3rem}.bar{display:flex;height:2.5rem;overflow:hidden;background:var(--line);border-radius:.4rem}i,b{background:var(--ink);width:60%;transition:width .44s}b{width:0;background:var(--ink)}[aria-expanded=true]~.bar i{width:36%}[aria-expanded=true]~.bar b{width:24%}#breakdown{border-left:3px solid var(--ink);padding-left:.8rem}`,
      js: `const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
go.onclick=()=>{
 const details=one("#breakdown")
 details.hidden=!details.hidden
 go.setAttribute("aria-expanded",String(!details.hidden))
}`,
    }),
  }),
  // DT05
  study({
    id: 'l127a',
    component: 'chart',
    topic: 'data',
    trigger: 'drag',
    goal: 'compare',
    where: 'Bandingkan waktu|Time comparison',
    title: 'Sorotan rentang pada dua grafik|Linked Range Highlight',
    task: 'Geser rentang dua hari dan bandingkan data atas dan bawah.|Move the two-day window and compare both data series.',
    benefit:
      'Sumbu waktu bersama mencegah pembandingan periode berbeda.|A shared time axis keeps the comparison synchronized.',
    risk: 'Pastikan jarak tiap hari sama di kedua grafik.|Keep day spacing identical on both charts.',
    alternative: 'Sediakan ringkasan nilai untuk hari terpilih.|Summarize the selected days in text.',
    result:
      'Dua grafik menyorot pasangan hari yang sama. Nilai kedua deret tersedia di bawahnya.|Both charts highlight the same pair of days. Values appear below.',
    aliases: 'linked brushing range highlight data graph',
    make: (t) => ({
      html: `<main class="panel stack"><svg viewBox="0 0 340 210" aria-hidden="true"><rect x="0" y="0" width="105" height="207" rx="6"/><g/><g transform="translate(0,101)"/></svg><label for="range">${t('Hari pertama', 'Starting day')}</label><input type="range" id="range" min="1" max="5" value="1"><output></output></main>`,
      css: `svg{width:100%}rect{fill:var(--line);transition:x .16s}path{stroke:var(--ink);stroke-width:3;fill:none}circle{fill:white;stroke:var(--ink);stroke-width:3}circle.selected{fill:var(--ink)}input{width:100%;margin:0}output{font-size:.9rem;min-height:3em}`,
      js: `const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const data=[[22,43,27,48,33,76],[31,65,38,46,72,36]]
const field=one("input")
all("g").forEach((group,i)=>{
 const values=data[i]
 const points=values.map((n,j)=>[25+58*j,90-n])
 group.innerHTML='<path d="M'+points.map(pair=>pair.join(" ")).join("L")+'"/>'+points.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="6"/>').join("")
})
function highlight(){
 const start=field.valueAsNumber-1
 one("rect").setAttribute("x",start*58)
 all("circle").forEach((dot,i)=>dot.classList.toggle("selected",i%6===start||i%6===start+1))
 one("output").textContent="${t('Hari', 'Days')} "+(start+1)+"–"+(start+2)+" · A "+data[0].slice(start,start+2).join(", ")+" · B "+data[1].slice(start,start+2).join(", ")
}
field.oninput=highlight
highlight()`,
    }),
  }),
]
