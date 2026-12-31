import { canvas, esc } from './kit.mjs'

// Each export receives one predicate and just the drawing code it needs.
// Positions and timetables are fictional. No geolocation or map service is used.
const streets = `
const ids=places.map((_,i)=>i)
const distance=([x,y],[u,v])=>Math.hypot(x-u,y-v)
function drawStreets(){
  for(let i=-1;i<=7;i++){
    line(28+i*76,0,4+i*76,256,3,dim)
    if(i<5)line(0,36+54*i,480,2+54*i,3,dim)
  }
  line(0,225,205,116,8,dim)
  line(205,116,480,152,8,dim)
}
function pin([x,y],i,selected){
  dot(x,y,18,stage)
  dot(x,y,15,selected?light:blue)
  if(!selected)dot(x,y,13,stage)
  text(letters[i],x,y,selected?stage:blue)
}`

const region = `
function boundary(points,active){
  const area=new Path2D()
  for(const [x,y] of points)area.lineTo(x,y)
  area.closePath()
  ctx.fillStyle=active?blue+"32":stage+"77"
  ctx.fill(area)
  ctx.strokeStyle=active?blue:dim
  ctx.lineWidth=active?4:2
  ctx.stroke(area)
  // The canvas uses two device pixels per drawing unit.
  return ([x,y])=>ctx.isPointInPath(area,2*x,2*y)
}`

function lesson(r) {
  const { t, n } = r
  if (n === 0)
    return {
      label: t('Radius', 'Radius'),
      task: t('Perlebar lingkaran sampai titik G ikut masuk.', 'Widen the circle until it includes G.'),
      why: t(
        'Batas jarak cocok untuk mencari fasilitas di sekitar titik tetap.',
        'A fixed center makes it easy to compare nearby amenities.',
      ),
      caution: t('Jarak lurus mengabaikan jalan memutar.', 'Straight-line distance ignores detours.'),
      alt: t('Gunakan waktu tempuh bila rute lebih penting.', 'Use travel time when the route matters.'),
      draw: `
        const meters=460+control.valueAsNumber*20
        const radius=meters/20
        dot(240,128,radius,blue+"28")
        ctx.strokeStyle=blue
        ctx.lineWidth=3
        ctx.stroke()
        dot(240,128,9,stage)
        dot(240,128,5,light)
        const selected=ids.filter(i=>distance(places[i],[240,128])<=radius)
        const metric=meters+" m"`,
    }
  if (n === 1)
    return {
      label: t('Batas timur', 'East edge'),
      task: t(
        'Geser batas kanan. Amati kapan D masuk ke wilayah.',
        'Move the right vertex. Watch when D enters the area.',
      ),
      why: t(
        'Garis patah bisa mengikuti batas kawasan yang tidak melingkar.',
        'A polygon can follow an irregular search area.',
      ),
      caution: t(
        'Tentukan perlakuan untuk titik tepat di batas.',
        'Define how to treat points on the boundary.',
      ),
      alt: t('Sediakan pilihan wilayah bernama.', 'Offer a list of named districts.'),
      init: region,
      draw: `
        const edge=116+320*p
        const vertices=[[28,24],[edge-20,26],[edge,111],[edge-7,231],[36,217],[62,138]]
        const inside=boundary(vertices,true)
        for(const [x,y] of vertices)box(x-5,y-5,10,10,light)
        const selected=ids.filter(i=>inside(places[i]))
        const metric=control.value+"%"`,
    }
  if (n === 2)
    return {
      label: t('Jarak ke rute', 'Distance to route'),
      task: t('Lebarkan koridor di kedua sisi jalur.', 'Widen the corridor on both sides of the route.'),
      why: t(
        'Jarak ke ruas terdekat membantu menemukan tempat singgah.',
        'Distance to the closest segment finds stops along a trip.',
      ),
      caution: t(
        'Jarak ke garis tidak menjamin adanya akses dari jalan.',
        'A point near a road might have no entrance on it.',
      ),
      alt: t('Bandingkan tambahan waktu perjalanan.', 'Compare the added travel time.'),
      init: `
        function offset([x,y],[u,v],[s,t]){
          const dx=s-u,dy=t-v
          const fraction=max(0,min(1,((x-u)*dx+(y-v)*dy)/(dx*dx+dy*dy)))
          return distance([x,y],[u+fraction*dx,v+fraction*dy])
        }`,
      draw: `
        const route=[[38,198],[145,171],[245,63],[334,102],[441,82]]
        const meters=80+control.valueAsNumber*8
        const width=meters/20
        ctx.beginPath()
        for(const [x,y] of route)ctx.lineTo(x,y)
        ctx.strokeStyle=blue+"45"
        ctx.lineWidth=width*2
        ctx.stroke()
        ctx.strokeStyle=blue
        ctx.lineWidth=4
        ctx.stroke()
        for(const point of [route[0],route.at(-1)])dot(...point,8,blue)
        const selected=ids.filter(i=>route.slice(1).some((end,j)=>offset(places[i],route[j],end)<=width))
        const metric=meters+" m"`,
    }
  if (n === 3)
    return {
      label: t('Batas waktu', 'Time limit'),
      task: t(
        'Bandingkan kapan E dan G terjangkau dari pusat.',
        'Compare when E and G become reachable from the hub.',
      ),
      why: t(
        'Durasi tiap ruas membedakan tempat yang dekat dari yang cepat dicapai.',
        'Timed segments distinguish a short distance from a quick trip.',
      ),
      caution: t(
        'Sebutkan moda dan waktu keberangkatan untuk estimasi nyata.',
        'Show transport mode and departure time for real estimates.',
      ),
      alt: t('Urutkan daftar menurut menit perjalanan.', 'Sort a list by travel time.'),
      draw: `
        const minutes=round(60*p)
        const arrivals=[37,26,9,35,14,6,19,51]
        const previous=[4,2,-1,6,5,-1,-1,6]
        const selected=ids.filter(i=>arrivals[i]<=minutes)
        for(const i of ids){
          const j=previous[i]
          const [x,y]=places[j]||[240,128]
          const [u,v]=places[i]
          const start=arrivals[j]||0
          const f=min(1,max(0,(minutes-start)/(arrivals[i]-start)))
          line(x,y,u,v,6,dim)
          if(f>0)line(x,y,x+(u-x)*f,y+(v-y)*f,5,light)
          const baseline=v<128?v-29:v+29
          box(u-16,baseline-11,32,22,stage)
          text(arrivals[i],u,baseline,blue)
        }
        polygon(240,128,12,4,0,blue)
        const metric=minutes+${JSON.stringify(t(' menit', ' min'))}`,
    }
  if (n === 4)
    return {
      label: t('Jam setempat', 'Local time'),
      task: t(
        'Geser waktu melewati tengah hari. C tutup pukul 13.00 dan buka lagi pukul 17.00.',
        'Move past noon. C closes at 13:00 and reopens at 17:00.',
      ),
      why: t(
        'Jadwal bertumpuk memperlihatkan jam buka yang beririsan dan jeda layanan.',
        'Stacked schedules reveal overlaps and breaks in service.',
      ),
      caution: t(
        'Gunakan zona waktu tempat dan periksa hari libur.',
        'Use the local time zone and account for holidays.',
      ),
      alt: t(
        'Tampilkan jam buka berikutnya pada setiap hasil.',
        'Include the next opening time in each result.',
      ),
      draw: `
        const schedule=[[[6,11]],[[7,16]],[[9,13],[17,21]],[[11,18]],[[15,20]],[[18,22]]]
        const minutes=360+10*control.valueAsNumber
        const x=hour=>62+(hour-6)*23
        const selected=[]
        for(const hour of [6,10,14,18,22]){
          line(x(hour),38,x(hour),239,2,dim)
          text(String(hour).padStart(2,'0')+':00',x(hour),21,blue)
        }
        schedule.forEach((periods,i)=>{
          const y=53+i*35
          const open=periods.some(([a,b])=>minutes>=60*a&&minutes<60*b)
          if(open){
            selected.push(i)
            dot(26,y,15,light)
          }
          text(letters[i],26,y,open?stage:blue)
          for(const [a,b] of periods){
            const current=minutes>=60*a&&minutes<60*b
            line(x(a)+6,y,x(b)-6,y,current?16:8,current?light:blue)
          }
        })
        const hand=x(minutes/60)
        line(hand,42,hand,238,7,stage)
        line(hand,42,hand,238,3,light)
        polygon(hand,42,7,3,tau/4,light)
        const metric=String(floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0')`,
    }
  if (n === 5)
    return {
      label: t('Urutan jarak', 'Nearest first'),
      task: t(
        'Geser titik asal. Baca tiga tujuan dari yang terdekat.',
        'Move the origin. Read the three closest stops in order.',
      ),
      why: t(
        'Urutan jarak membantu pengunjung membandingkan tiga pilihan terdekat.',
        'A distance ranking keeps three nearby choices in view.',
      ),
      caution: t(
        'Tawarkan titik asal manual tanpa meminta akses lokasi.',
        'Allow a manual origin without requesting location access.',
      ),
      alt: t(
        'Gunakan radius bila jumlah hasil boleh berubah.',
        'Use a radius when the result count can vary.',
      ),
      draw: `
        const origin=[35+410*p,124+4*cos(a)]
        const d=i=>distance(origin,places[i])
        const selected=ids.slice().sort((i,j)=>d(i)-d(j)||i-j).slice(0,3)
        selected.forEach((i,rank)=>{
          ctx.setLineDash(rank?[6,7]:[])
          line(...origin,...places[i],rank?3:5,rank?blue:light)
        })
        ctx.setLineDash([])
        dot(...origin,11,stage)
        polygon(...origin,10,4,0,blue)
        const metric=selected.map(i=>letters[i]).join(' · ')`,
    }
  if (n === 6)
    return {
      label: t('Kawasan', 'District'),
      task: t(
        'Pilih barat, tengah, atau timur dengan tombol panah atau penggeser.',
        'Select west, central or east with the arrow keys or slider.',
      ),
      why: t(
        'Batas tetap memudahkan perbandingan antarwilayah.',
        'Fixed boundaries make neighborhoods easy to compare.',
      ),
      caution: t(
        'Jelaskan apakah alamat di perbatasan ikut dihitung.',
        'Clarify whether addresses on the border are included.',
      ),
      alt: t('Tawarkan pencarian berdasarkan kode pos.', 'Offer a postal code search.'),
      init: region,
      draw: `
        const districts=[
          [[10,14],[198,14],[177,115],[158,243],[10,243]],
          [[198,14],[350,14],[305,117],[273,243],[158,243],[177,115]],
          [[350,14],[469,14],[469,243],[273,243],[305,117]]
        ]
        const zone=min(2,floor(3*p))
        const areas=districts.map((points,i)=>boundary(points,i===zone))
        const selected=ids.filter(i=>areas[zone](places[i]))
        const metric=${JSON.stringify(t(['Barat', 'Tengah', 'Timur'], ['West', 'Central', 'East']))}[zone]`,
    }
  return {
    label: t('Titik awal', 'Starting point'),
    task: t(
      'Geser pin untuk mengganti lokasi. Kembali ke ujung kiri untuk memulihkan titik otomatis.',
      'Move the pin to override the origin. Return to the left edge to restore the automatic point.',
    ),
    why: t(
      'Memilih titik jemput sendiri membantu ketika deteksi lokasi meleset.',
      'A manual pickup point helps when an estimated location is inaccurate.',
    ),
    caution: t(
      'Pertahankan titik awal sampai pengguna menyetujui penggantinya.',
      'Keep the original point until the user confirms the change.',
    ),
    alt: t('Sediakan isian alamat jemput.', 'Provide a pickup address field.'),
    draw: `
      const base=[40,144]
      const target=[40+400*p,144-22*sin(Math.PI*p)]
      const d=i=>distance(target,places[i])
      const selected=[ids.reduce((a,b)=>d(a)<=d(b)?a:b)]
      ctx.setLineDash([6,7])
      line(...base,...target,4,blue)
      ctx.setLineDash([])
      dot(...base,12,blue)
      dot(...base,6,stage)
      const [x,y]=target
      polygon(x,y-10,12,3,tau/4,light)
      dot(x,y-25,16,light)
      dot(x,y-25,7,stage)
      const metric=p===0?${JSON.stringify(t('Otomatis', 'Auto'))}:'+'+round(400*p)+' m'`,
  }
}

export function places(r) {
  const { t, n } = r
  const { label, draw, init = '', ...notes } = lesson(r)
  const timetable = n === 4
  const points =
    n === 7
      ? [
          [56, 49],
          [146, 58],
          [276, 50],
          [380, 54],
          [127, 202],
          [215, 210],
          [319, 204],
          [417, 205],
        ]
      : [
          [56, 56],
          [160, 58],
          [276, 88],
          [388, 54],
          [127, 170],
          [215, 182],
          [319, 160],
          [417, 205],
        ]
  const intro = `<div class="legend"><span>${esc(r.name)}</span><span id="matches"></span></div>`
  const setup = `
    const letters='ABCDEFGH'
    const stage='${r.colors?.stage || '#062e38'}'
    const matches=document.querySelector('#matches')
    function text(caption,x,y,ink){
      ctx.fillStyle=ink
      ctx.textAlign='center'
      ctx.textBaseline='middle'
      ctx.font='700 17px "Plus Jakarta Sans",sans-serif'
      ctx.fillText(caption,x,y)
    }
    ${timetable ? '' : 'const places=' + JSON.stringify(points) + '\n' + streets}
    ${init}`
  const body = `
    ${timetable ? '' : 'drawStreets()'}
    ${draw}
    ${timetable ? '' : 'places.forEach((point,i)=>pin(point,i,selected.includes(i)))'}
    const list=selected.map(i=>letters[i]).join(', ')||${JSON.stringify(t('Tidak ada', 'None'))}
    matches.textContent=${n === 7 ? 'list' : "selected.length+' / " + (timetable ? 6 : 8) + "'"}
    value.textContent=metric
    const result=metric+' · '+${JSON.stringify(t('Hasil', 'Results'))}+' '+list
    control.setAttribute('aria-valuetext',result)
    canvas.setAttribute('aria-label',result)`
  const scene = canvas(r, body, { label, intro, init: setup, drawsText: true })
  // The slider already announces the metric and results as a single value.
  scene.js += `
    value.setAttribute("aria-live","off")
    function point(event){
      if(!event.isPrimary || event.button>0)return
      const rect=canvas.getBoundingClientRect()
      const position=round(100*(event.clientX-rect.left)/rect.width)
      if(position===control.valueAsNumber)return
      control.value=String(position)
      change()
    }
    canvas.addEventListener('pointerdown',point)
    canvas.addEventListener('pointermove',point)`
  if (n === 6)
    scene.js += `
      control.addEventListener("keydown",event=>{
        if(!["ArrowRight","ArrowUp","ArrowLeft","ArrowDown"].includes(event.key))return
        event.preventDefault()
        const index=Math.min(2,Math.floor(3*control.valueAsNumber/100))
        const direction=["ArrowRight","ArrowUp"].includes(event.key)?1:-1
        control.value=String(50*Math.max(0,Math.min(2,index+direction)))
        control.dispatchEvent(new Event('input',{bubbles:true}))
      })`
  return { ...scene, ...notes, trigger: 'hover', simulation: true }
}
