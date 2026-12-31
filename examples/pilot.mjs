import { scene, range, wheel } from './helpers.mjs'
import { gsapCode } from './recipes.mjs'

export const pilot = [
  scene('A01a', 'scroll', 'explain', (t) => {
    const steps = [
      [
        t('Saluran', 'Inlet'),
        t('Aliran air diarahkan ke sisi roda.', 'Water flows toward one side of the wheel.'),
      ],
      [
        t('Sudu', 'Paddles'),
        t(
          'Air mendorong tiap sudu sehingga roda berputar.',
          'Water pushes against the paddles to spin the wheel.',
        ),
      ],
      [
        t('Poros', 'Axle'),
        t(
          'Putaran diteruskan melalui poros di tengah roda.',
          'The central axle transfers the rotation.',
        ),
      ],
    ]
    return {
      title: t('Diagram kincir air', 'Water wheel diagram'),
      instruction: t(
        'Gulir tiga tahap. Perhatikan kapan diagram ikut bergerak.',
        'Scroll through three steps. Watch when the diagram moves away.',
      ),
      why: t(
        'Di artikel teknik, satu diagram tetap terlihat saat pembaca mencocokkan tiap bagian dengan langkahnya.',
        'In technical articles, a single diagram stays visible while readers match each part to a step.',
      ),
      caution: t(
        'Hindari pin jika ilustrasi lebih tinggi dari layar atau area gulir sempit.',
        'Avoid pinning in a short scroll region or when the diagram is taller than the screen.',
      ),
      alt: t(
        'Letakkan diagram di antara langkah dan pertahankan urutan baca.',
        'Place the diagram between steps in reading order.',
      ),
      stages: [
        t('Diagram masuk', 'Diagram enters'),
        t('Tertahan di samping teks', 'Held beside the text'),
        t('Lepas di akhir bagian', 'Released at the end'),
      ],
      aliases:
        'pinned section sticky scroll pin gambar diam teks jalan gambar tetap saat scroll gambar tidak bergerak teks bergerak fixed image scrolling text',
      engine: 'css',
      assets: ['valley.webp'],
      html: `<header><h1>${t('Kincir air', 'Water wheel')}</h1><p>${t('Dari aliran ke putaran', 'From flow to rotation')}</p><a href="#steps">${t('Lihat cara kerja', 'See how it works')} <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M10 2v15m-6-6 6 6 6-6"/></svg></a></header>
        <main id="steps"><figure>${wheel(t('Kincir air dengan 12 sudu', 'Water wheel with twelve paddles'))}</figure>
        <ol>${steps.map(([name, desc]) => `<li><h2>${name}</h2><p>${desc}</p></li>`).join('')}</ol></main>
        <footer><strong>${t('Tenaga air', 'Water power')}</strong><p>${t('Energi aliran kini menjadi gerak mekanis.', 'Flowing water now drives a machine.')}</p><a href="#">${t('Kembali ke awal', 'Back to top')} <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M10 18V3m-6 6 6-6 6 6"/></svg></a></footer>`,
      css: `body{display:block}header,footer{width:100%;padding:clamp(1.5rem,7svh,4rem) 8%;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;min-height:100svh}
      header{color:white;background:linear-gradient(90deg,#101214df,#101214ac 45%,#10121496 62%,#10121412 91%),url(valley.webp) center/cover}
      @media(max-width:620px){header{background-image:linear-gradient(90deg,#101214db,#101214a8 72%,#10121466),url(valley.webp)}}
      header h1{font:720 clamp(2.5rem,8.5vw,5.35rem)/1.1 var(--display);letter-spacing:-.035em;margin-bottom:.16em}
      header p{font-size:clamp(.95rem,2.5vw,1.4rem)}
      header a{padding:.5rem 1.125rem;border:1px solid white;border-radius:var(--button-radius);display:flex;align-items:center;gap:.6rem;color:white;min-height:44px;font-size:.9rem;margin-top:1rem;font-weight:600;text-decoration:none}
      header a:hover{color:var(--ink);background:white}footer a:hover{color:white;text-decoration:underline}header a:focus-visible,footer a:focus-visible{outline-color:white;box-shadow:none}
      main{display:grid;grid-template-columns:45% minmax(0,1fr);gap:6%;width:min(92%,58rem);align-items:start}.pin-spacer{max-inline-size:100%}
      figure{position:sticky;inset-block-start:calc(50svh - min(20vw,20svh));margin:0;align-self:start;color:var(--ink)}
      svg.wheel{width:min(40vw,40svh);margin:auto}figure{max-width:min(40vw,40svh)}
      ol{padding:0;list-style-position:inside}li{min-height:80svh;display:grid;align-content:center;overflow-wrap:anywhere}
      footer{background:var(--ink);color:white}footer a{display:flex;align-items:center;gap:.5rem;min-height:44px;color:white;font-weight:600;text-decoration:none}footer strong{font:650 2.2rem var(--display)}
      @media(max-height:240px),(prefers-reduced-motion:reduce){figure{position:static}main{display:block}li{min-height:8rem}}`,
      variant: {
        engine: 'gsap',
        plugins: ['ScrollTrigger'],
        css: `figure{position:static;inset-block-start:auto}`,
        js: `gsap.registerPlugin(ScrollTrigger)
        const media=gsap.matchMedia()
        media.add("(min-height:241px) and (prefers-reduced-motion:no-preference)",()=>{
          const figure=document.querySelector("figure")
          ScrollTrigger.create({trigger:figure,pin:true,pinSpacing:false,start:"center center",
            endTrigger:"main",end:()=> "bottom center+=" + figure.offsetHeight/2,invalidateOnRefresh:true})
        })
        addEventListener("pagehide",()=>media.revert(),{once:true})`,
      },
    }
  }),
  scene('B01a', 'press', 'feedback', (t) => ({
    title: t('Ikon putar dan jeda', 'Play and pause icon'),
    instruction: t(
      'Tekan Putar, lalu tekan Jeda saat ikon sedang berubah.',
      'Press Play, then Pause while the icon is changing.',
    ),
    why: t(
      'Di pemutar media, satu tombol menunjukkan tindakan berikutnya tanpa memindahkan fokus.',
      'A player can signal the next action on one button without moving focus.',
    ),
    caution: t(
      'Jangan andalkan siluet untuk menyampaikan status penting.',
      'Avoid relying on silhouettes for critical states.',
    ),
    alt: t(
      'Ganti kedua ikon langsung dan tetap tampilkan label tombol.',
      'Swap icons immediately and keep the action label visible.',
    ),
    aliases:
      'morph perubahan bentuk icon berubah bentuk ikon berubah bentuk play to pause morphing shape tween animasi tombol',
    stages: [
      t('Segitiga putar', 'Play triangle'),
      t('Dua bagian terpisah', 'Two parts separate'),
      t('Dua batang jeda', 'Pause bars'),
    ],
    html: `<main><button id="toggle"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M25 14L55 32L55 68L25 86Z"/><path d="M55 32L85 50L85 50L55 68Z"/></svg><span>${t('Putar', 'Play')}</span></button><progress value="0" max="6" aria-label="${t('Waktu', 'Time')}"></progress></main>`,
    css: `main{display:grid;justify-items:center;gap:1rem}button{display:grid;justify-items:center;gap:1rem;color:var(--ink);background:transparent;border:0}button span{border:1px solid currentColor;border-radius:var(--button-radius);padding:.6rem 1.25rem;min-height:44px}svg{fill:white;width:7rem;border-radius:50%;background:var(--stage);padding:1.8rem;box-shadow:var(--shadow)}progress{width:min(80%,20rem);height:.625rem;accent-color:var(--accent)}`,
    js: `const button=document.querySelector("button"), paths=button.querySelectorAll("path")
    const track=document.querySelector("progress")
    const play=[[25,14,55,32,55,68,25,86],[55,32,85,50,85,50,55,68]]
    const pause=[[20,16,42,16,42,84,20,84],[58,16,80,16,80,84,58,84]]
    const reduced=matchMedia("(prefers-reduced-motion: reduce)")
    let playing=false, fraction=0, frame=0, last=0
    function tick(now){
      const dt=Math.max(0,now-last); last=now
      if(playing)track.value+=dt/1000
      if(track.value>=6){playing=false;track.value=0;label()}
      fraction=reduced.matches?Number(playing):Math.max(0,Math.min(1,fraction+(playing?1:-1)*dt/430))
      const p=fraction*fraction*(3-2*fraction)
      paths.forEach((path,i)=>{
        const xy=play[i].map((v,j)=>v+(pause[i][j]-v)*p)
        path.setAttribute("d","M"+xy.join(" ")+"Z")
      })
      if(playing||fraction>0)frame=requestAnimationFrame(tick)
    }
    function label(){button.querySelector("span").textContent=playing?"${t('Jeda', 'Pause')}":"${t('Putar', 'Play')}"}
    button.onclick=()=>{playing=!playing;label();cancelAnimationFrame(frame);last=performance.now();frame=requestAnimationFrame(tick)}
    addEventListener("example:suspend",()=>cancelAnimationFrame(frame))
    addEventListener("example:resume",()=>{if(playing||fraction>0){last=performance.now();frame=requestAnimationFrame(tick)}})
    addEventListener("pagehide",()=>cancelAnimationFrame(frame))`,
    variant: {
      engine: 'gsap',
      plugins: ['MorphSVGPlugin'],
      js: `gsap.registerPlugin(MorphSVGPlugin)
      const btn=document.querySelector("button"),bar=document.querySelector("progress"),paths=btn.querySelectorAll("path")
      let playing=false
      const ctx=gsap.context(()=>{
        const reduced=matchMedia("(prefers-reduced-motion:reduce)")
        const icon=gsap.timeline({paused:true})
        reduced.onchange=()=>icon.progress(Number(playing)).pause()
        icon.to(paths[0],{morphSVG:"M20 16L42 16L42 84L20 84Z",duration:.43},0)
        icon.to(paths[1],{morphSVG:"M58 16L80 16L80 84L58 84Z",duration:.43},0)
        const clock=gsap.to(bar,{paused:true,value:6,duration:6,ease:"none",onComplete:()=>{clock.pause(0);toggle()}})
        function toggle(){
          playing=!playing
          btn.querySelector("span").textContent=playing?"${t('Jeda', 'Pause')}":"${t('Putar', 'Play')}"
          if(reduced.matches)icon.progress(Number(playing)).pause()
          else if(playing)icon.play();else icon.reverse()
          if(playing)clock.play();else clock.pause()
        }
        btn.onclick=toggle
      })
      addEventListener("pagehide",()=>{ctx.revert();btn.onclick=null})`,
    },
  })),
  scene('A01b', 'scroll', 'explain', (t) => ({
    title: t('Peta perjalanan', 'Route map'),
    instruction: t(
      'Gulir cerita untuk mengikuti penanda halte.',
      'Scroll the story to follow the stop marker.',
    ),
    why: t(
      'Di laporan perjalanan, posisi peta yang tetap membantu pembaca melihat hubungan antarlokasi.',
      'In a travel story, a fixed map keeps the relationship between stops clear.',
    ),
    caution: t(
      'Jangan gunakan peta ilustratif untuk petunjuk navigasi sesungguhnya.',
      'Illustrated maps are unsuitable for real directions.',
    ),
    alt: t('Tampilkan urutan halte beserta jaraknya.', 'List stops in order with distances.'),
    html: `<main><svg viewBox="68 50 220 220" aria-label="${t('Peta ilustrasi', 'Illustrative map')}" role="img">
      <defs><path id="coast" d="M205 20Q287 43 224 131C185 177 201 217 144 294H0V0Z"/>
      <clipPath id="land"><use href="#coast"/></clipPath>
      <path id="route" d="M116 195C111 147 154 196 179 152C210 96 202 110 244 116" pathLength="1"/></defs>
      <rect x="68" y="50" width="220" height="220" fill="var(--contour-sky)"/>
      <g stroke="white" fill="none" stroke-width="1.5"><use href="#coast" x="11"/><use href="#coast" x="22"/><use href="#coast" fill="#deedf8" stroke-width="3"/>
      <path clip-path="url(#land)" stroke-width="5" d="M94 73L202 257M66 168L225 45M31 254Q177 120 247 182M148 41L172 115L292 196M113 235L211 180M190 96L214 61"/>
      <use href="#route" stroke-width="11"/><use href="#route" stroke="var(--contour-edge)" stroke-dasharray=".02 .05" stroke-width="5"/>
      <use id="done" href="#route" stroke="var(--contour-blue)" stroke-width="6" stroke-dasharray="1" stroke-dashoffset="1"/></g>
      <circle cx="116" cy="195" r="7"/><circle cx="179" cy="152" r="7"/><circle cx="244" cy="116" r="7"/>
      <g id="pin"><path fill="var(--accent)" d="M0 1Q-26 -24 -26 -39a26 26 0 0 1 52 0Q26 -24 0 1Z"/><path d="M-9 -39a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" fill="white"/></g></svg>
    <ol>${[t('Stasiun', 'Station'), t('Kebun raya', 'Botanic garden'), t('Dermaga', 'Pier')].map((stop, i) => `<li><strong>${stop}</strong><span>${[0, 4, 7][i]} km</span></li>`).join('')}</ol></main>`,
    css: `main{display:grid;grid-template-columns:46% minmax(0,1fr);gap:6%;align-items:start;width:min(80%,42rem)}
    svg{position:sticky;top:calc(50svh - min(18.4vw,7.73rem,35svh));width:min(100%,70svh);aspect-ratio:1;justify-self:center;border-radius:50%;outline:1px solid var(--line);border:5px solid white}
    ol{padding:0;margin:0;list-style:none}li{min-height:100svh;display:grid;align-content:center;overflow-wrap:anywhere;gap:.45rem;font:700 clamp(1.2rem,4vw,2.5rem)/1.15 var(--display);letter-spacing:-.04em}li:after{content:"";margin-top:.5rem;width:2em;border-bottom:2px solid var(--line)}span{font-size:.83em;color:var(--accent)}circle{stroke:white;stroke-width:3;fill:var(--accent)}
    @media(prefers-reduced-motion:no-preference){#pin{transition:transform .38s var(--ease-out)}#done{transition:stroke-dashoffset .38s var(--ease-out)}}
    @media(max-width:460px){main{width:92%;gap:4%}svg{top:calc(50svh - min(21vw,35svh))}}
    @media(prefers-reduced-motion:reduce){main{align-items:center}svg{position:static}li{min-height:6rem}}`,
    js: `const stops=[...document.querySelectorAll("li")],dots=document.querySelectorAll("circle")
    const pin=document.querySelector("#pin"),done=document.querySelector("#done")
    let previous=-1
    function sync(){const distances=stops.map(s=>Math.abs(s.getBoundingClientRect().top+s.offsetHeight/2-innerHeight/2))
    const current=distances.indexOf(Math.min(...distances))
    if(current===previous)return
    previous=current
    const dot=dots[current]
    pin.style.transform="translate("+dot.cx.baseVal.value+"px,"+dot.cy.baseVal.value+"px)"
    done.style.strokeDashoffset=[1,.48,0][current]
    stops.forEach((s,i)=>{s.classList.toggle("active",i===current);dots[i].classList.toggle("active",i===current);if(i===current)s.setAttribute("aria-current","step");else s.removeAttribute("aria-current")})}
    sync()
    if ("IntersectionObserver" in window){const io=new IntersectionObserver(sync,{rootMargin:"-45% 0px -45% 0px"})
    stops.forEach(s=>io.observe(s));addEventListener("pagehide",()=>io.disconnect())}
    addEventListener("scroll",sync,{passive:true});addEventListener("resize",sync)`,
  })),
  scene('B01b', 'press', 'feedback', (t) => ({
    title: t('Gelombang suara', 'Sound waves'),
    instruction: t(
      'Tekan Putar untuk mendengar nada singkat. Gunakan mode bisu bila perlu.',
      'Play a brief tone. Choose mute to watch silently.',
    ),
    why: t(
      'Di daftar cuplikan audio, gelombang membedakan trek yang dimainkan dari trek lain.',
      'In an audio list, a wave distinguishes the playing track.',
    ),
    caution: t(
      'Gelombang ilustratif tidak mewakili pengukuran suara.',
      'An illustrative wave cannot measure sound.',
    ),
    alt: t('Gunakan status teks Putar dan Jeda.', 'Use text labels for Play and Pause.'),
    html: `<main class="stack"><div class="wave" aria-hidden="true">${range(34, () => '<i></i>')}</div><div class="row"><button>${t('Putar', 'Play')}</button><label class="row"><input type="checkbox">${t('Bisu', 'Mute')}</label></div><output></output></main>`,
    css: `.wave{display:flex;gap:4px;height:140px;align-items:center}.wave i{flex:1;background:var(--accent);height:100%;border-radius:8px;transform:scaleY(.08);transition:transform .25s}`,
    js: `let ctx,timer,active=false
    const btn=document.querySelector("button"),mute=document.querySelector("input"),out=document.querySelector("output")
    function stop(){active=false;clearTimeout(timer);ctx?.close();ctx=null;btn.textContent="${t('Putar', 'Play')}"; out.textContent="${t('Dijeda', 'Paused')}";document.querySelectorAll("i").forEach(e=>e.style.transform="scaleY(.08)")}
    btn.onclick=async()=>{
      if(active)return stop()
      active=true
      try{
        if(!mute.checked){ctx=new AudioContext();const osc=ctx.createOscillator(),gain=ctx.createGain();gain.gain.value=.025;osc.frequency.value=240;osc.connect(gain).connect(ctx.destination);osc.start();await ctx.resume();if(!active)return}
        out.textContent=mute.checked?"${t('Berjalan tanpa suara', 'Playing silently')}":"${t('Sedang diputar', 'Playing')}"
        btn.textContent="${t('Jeda', 'Pause')}"
        document.querySelectorAll("i").forEach((e,i)=>e.style.transform="scaleY("+(.12+.8*Math.abs(Math.sin(i*.55)*Math.cos(i*.17)))+")")
        timer=setTimeout(stop,3000)
      }catch{stop();out.textContent="${t('Audio diblokir. Coba mode bisu.', 'Audio blocked. Try muting.')}"}
    };mute.onchange=stop;addEventListener("example:suspend",()=>{if(active)stop()});addEventListener("pagehide",stop);document.onvisibilitychange=()=>{if(document.hidden)stop()}`,
  })),
  ...[false, true].map((shop) =>
    scene(shop ? 'B02b' : 'B02a', 'press', 'navigate', (t) => {
      const names = shop
        ? [t('Cetakan Danau', 'Lake print'), t('Cetakan Bukit', 'Hill print')]
        : [t('Senja di lereng', 'Evening slopes'), t('Lembah biru', 'Blue valley')]
      return {
        title: shop
          ? t('Gambar ke panel produk', 'Image to product panel')
          : t('Sampul ke artikel', 'Thumbnail to article cover'),
        instruction: shop
          ? t('Pilih cetakan untuk melihat versi besar.', 'Select a print to inspect it.')
          : t('Buka artikel lalu kembali ke sampul asal.', 'Open a story and return to its cover.'),
        why: shop
          ? t(
              'Saat membandingkan produk, gerak memperjelas benda yang sedang dipilih.',
              'Motion confirms which product is being compared.',
            )
          : t(
              'Di majalah, sampul yang ikut berpindah menjaga orientasi pembaca.',
              'In an editorial feed, the moving cover preserves the reader’s place.',
            ),
        caution: t(
          'Hindari saat dua gambar berbeda atau pembaca harus berpindah cepat.',
          'Avoid if images differ or the task needs rapid switching.',
        ),
        alt: t(
          'Buka rincian langsung dan kembalikan fokus saat ditutup.',
          'Open details directly and restore focus on close.',
        ),
        aliases:
          'thumbnail opens into detail hero image shared element transisi gambar ' +
          (shop
            ? 'foto produk membesar buka detail product image grows'
            : 'animasi transisi halaman page transition animation'),
        variant: shop
          ? undefined
          : gsapCode(
              `const detail=document.querySelector("article")
       const back=detail.querySelector("button"),links=[...document.querySelectorAll("nav a")]
       const cover=detail.querySelector("img")
       let selected,move
       function swap(link,open){
        move?.progress(1)
        const thumb=link.querySelector("img")
        thumb.dataset.flipId=cover.dataset.flipId="picture"
        const state=Flip.getState(open?thumb:cover)
        cover.src=thumb.src;cover.alt=link.textContent.trim()
        detail.querySelector("h2").textContent=cover.alt
        detail.hidden=!open
        if(!reduce.matches)move=Flip.from(state,{targets:open?cover:thumb,scale:true,duration:.52,ease:"power2.inOut"})
        ;(open?detail:link).focus()
       }
       for(const link of links)link.onclick=e=>{e.preventDefault();selected=link;swap(link,true)}
       back.onclick=()=>swap(selected,false)
       reduce.onchange=()=>move?.progress(1)
       return ()=>move?.kill()`,
              ['Flip'],
            ),
        assets: ['valley.webp', 'ridge.webp'],
        html: `<main><nav>${names.map((title, i) => `<a href="#item-${i}" data-id="${i}"><img alt="" src="${i ? 'valley' : 'ridge'}.webp"><b>${title}</b></a>`).join('')}</nav><article hidden tabindex="-1"><img alt="" src="ridge.webp"><h2></h2><p>${shop ? '30 × 40 cm' : t('Di bawah langit pucat, air memantulkan lapisan pegunungan.', 'Under a pale sky, the water mirrors the layers of mountains.')}</p><button>${t('Kembali', 'Back')}</button></article></main>`,
        css: `main{display:${shop ? 'flex' : 'block'};align-items:center;gap:1rem}nav{display:${shop ? 'grid' : 'flex'};gap:.8rem}nav a{flex:1;min-width:0;text-decoration:none;color:inherit}img{width:100%;border-radius:1rem;margin-bottom:.6rem}article{flex:2;min-width:0;background:white;border:1px solid var(--line);border-radius:var(--radius);padding:1rem}nav:has(+ article:not([hidden])){${shop ? 'width:28%' : 'display:none'}}article img{view-transition-name:cover}:root{view-transition-name:none}::view-transition{pointer-events:none}::view-transition-group(cover){animation-duration:.44s}@media(max-width:400px){main{display:block}nav:has(+ article:not([hidden])){display:none}}`,
        js: `const article=document.querySelector("article"),links=[...document.querySelectorAll("a")];let origin
      function change(update){if(document.startViewTransition&&!matchMedia("(prefers-reduced-motion:reduce)").matches)document.startViewTransition(update);else update()}
      links.forEach(link=>link.onclick=e=>{e.preventDefault();origin=link;const img=link.querySelector("img")
      if(article.hidden)img.style.viewTransitionName="cover"
      change(()=>{img.style.viewTransitionName="";article.querySelector("img").src=img.src;article.querySelector("h2").textContent=link.textContent;article.hidden=false;article.focus()})})
      article.querySelector("button").onclick=()=>change(()=>{article.hidden=true;origin.querySelector("img").style.viewTransitionName="cover";origin.focus()})
      links.forEach(link=>link.addEventListener("blur",()=>link.querySelector("img").style.viewTransitionName=""))`,
      }
    }),
  ),
  ...[false, true].map((inbox) =>
    scene(inbox ? 'G01b' : 'G01a', 'press', 'navigate', (t) => {
      const names = inbox
        ? [
            t('Rencana perjalanan kelompok', 'Group itinerary'),
            t('Catatan rapat redaksi hari Senin', 'Monday editorial meeting notes'),
            t('Draf terbaru', 'Latest draft'),
          ]
        : [t('Gunung', 'Mountains'), t('Danau', 'Lake'), t('Kabut', 'Fog')]
      const messages = [
        t('Rute baru berakhir di danau.', 'The new route ends at the lake.'),
        t('Pilih dua foto untuk halaman pembuka.', 'Select two photos for the opening page.'),
        t('Catatan baru siap dibaca.', 'Your new notes are ready to read.'),
      ]
      return {
        title: inbox ? t('Kotak masuk', 'Inbox') : t('Daftar ilustrasi', 'Illustration browser'),
        instruction: t(
          'Pilih baris lain dan perhatikan judul di panel.',
          'Choose another row and check the pane title.',
        ),
        why: inbox
          ? t(
              'Pembaca bisa memilah pesan tanpa kehilangan posisi daftar.',
              'A reader can triage messages without losing the list.',
            )
          : t(
              'Pemilihan visual lebih cepat jika daftar tetap di sampingnya.',
              'Comparing visuals is quicker with a list still in view.',
            ),
        caution: t(
          'Saat panel terlalu kecil, isi panjang sulit dibaca.',
          'A cramped pane makes long content hard to read.',
        ),
        alt: t(
          'Gunakan satu halaman khusus dan pulihkan baris pilihan.',
          'Use a dedicated page and restore the selected row.',
        ),
        assets: inbox ? [] : ['valley.webp', 'ridge.webp'],
        html: `<main class="panel"><nav>${names.map((n, i) => `<a href="#item-${i}">${n}${inbox ? ' <small>' + t('Baru', 'New') + '</small>' : ''}</a>`).join('')}</nav><article>${names.map((n, i) => `<section id="item-${i}" ${i ? 'hidden' : ''}><h2>${n}</h2>${inbox ? messages[i] : `<img src="${i === 0 ? 'ridge' : 'valley'}.webp" alt="${n}" style="filter:${['saturate(.5)', 'none', 'grayscale(1)'][i]}">`}</section>`).join('')}</article></main>`,
        css: `main{display:grid;grid-template-columns:2fr 3fr;gap:1rem;overflow-wrap:anywhere}nav{display:flex;flex-direction:column;gap:.5rem}nav a{display:flex;align-items:center;flex-wrap:wrap;gap:.25rem;padding:.5rem .75rem;color:inherit;min-height:44px;border:1px solid currentColor;border-radius:var(--button-radius)}a[aria-current]{font-weight:750;background:var(--line)}small{color:var(--ink)}img{border-radius:9px}@media(max-width:440px){main{grid-template-columns:1fr}nav{flex-direction:row;flex-wrap:wrap}}`,
        js: `function select(){const links=[...document.links],id=links.find(a=>a.hash===location.hash)?.hash||links[0].hash
      for(const a of links){const selected=a.hash===id
        document.querySelector(a.hash).hidden=!selected
        if(selected){a.setAttribute("aria-current","true");a.querySelector("small")?.remove()}else a.removeAttribute("aria-current")}}
      addEventListener("hashchange",select);select()`,
      }
    }),
  ),
  ...[false, true].map((date) =>
    scene(date ? 'J01b' : 'J01a', 'input', 'prevent', (t) => ({
      title: date ? t('Tanggal pulang', 'Return date') : t('Format alamat email', 'Email format'),
      instruction: date
        ? t(
            'Atur tanggal pulang sebelum tanggal berangkat, lalu perbaiki.',
            'Pick a return date before departure, then correct it.',
          )
        : t(
            'Ketik “nama@”, lalu pindahkan fokus ke luar kolom.',
            'Enter “name@”, then move focus away.',
          ),
      why: date
        ? t(
            'Di pemesanan, penjelasan di dekat tanggal pulang memberi tahu hubungan kedua tanggal.',
            'In bookings an adjacent message explains the relationship between dates.',
          )
        : t(
            'Saat mendaftar, pembaca dapat memperbaiki format alamat di tempat.',
            'In signup, a local hint lets people fix the format immediately.',
          ),
      caution: date
        ? t(
            'Lewati tanggal pulang untuk perjalanan satu arah.',
            'Skip the return field for one-way trips.',
          )
        : t(
            'Format valid tidak membuktikan kepemilikan alamat.',
            'Correct format does not prove address ownership.',
          ),
      alt: t(
        'Untuk banyak kesalahan, sertakan ringkasan dengan tautan ke kolom.',
        'For multiple errors, link a summary to each field.',
      ),
      html: `<main class="panel stack">${date ? `<label>${t('Berangkat', 'Departure')}<input type="date" required value="2027-03-19"></label><label>${t('Pulang', 'Return')}<input type="date" aria-describedby="note" required value="2027-03-21"></label>` : `<label>Email<input type="email" autocomplete="off" placeholder="reader@example.com" required aria-describedby="note"></label>`}<output id="note"></output><button>${t('Periksa', 'Check')}</button></main>`,
      css: `input{margin-top:.5rem}output{color:var(--ink)}input[aria-invalid=true]{border-color:var(--ink)!important}`,
      js: `const fields=[...document.querySelectorAll("input")],note=document.querySelector("output")
    function check(){let invalid=fields.find(f=>!f.validity.valid)
      const backwards=${date ? '!invalid && fields[1].value<fields[0].value' : 'false'}
      if(backwards)invalid=fields[1]
      fields.forEach(f=>{f.setAttribute("aria-invalid",String(f===invalid));f.setAttribute("aria-describedby","note")})
      note.classList.toggle("error",!!invalid)
      note.textContent=backwards?"${t('Pilih tanggal pulang yang sama atau lebih akhir.', 'Choose the same or a later return date.')}":invalid?"${date ? t('Isi kedua tanggal.', 'Enter both dates.') : t('Gunakan format reader@example.com.', 'Use the format reader@example.com.')}":"${t('Format sesuai.', 'Format looks good.')}"}
    fields.forEach(f=>{f.onblur=check;f.oninput=()=>{if(note.textContent)check()}})
    document.querySelector("button").onclick=check`,
    })),
  ),
  ...[false, true].map((board) =>
    scene(board ? 'M02b' : 'M02a', 'press', 'recover', (t) => ({
      title: board ? t('Pindahkan kartu', 'Move a card') : t('Arsipkan catatan', 'Archive a note'),
      instruction: board
        ? t('Pindahkan dua kartu lalu urungkan dua kali.', 'Move two cards, then undo twice.')
        : t(
            'Arsipkan catatan lalu urungkan untuk mengembalikannya.',
            'Archive a note, then undo to restore it.',
          ),
      aliases: 'undo archive kembalikan hapus batal restore',
      why: t(
        'Tindakan berulang seperti merapikan daftar tetap cepat karena tidak perlu konfirmasi setiap saat.',
        'Repeated list edits stay quick without a confirmation for every change.',
      ),
      caution: t(
        'Jangan tawarkan urungkan bila perubahan permanen atau ada konflik versi.',
        'Avoid Undo for permanent changes or version conflicts.',
      ),
      alt: t(
        'Tinjau dampak sebelum menyimpan perubahan yang tidak dapat dibatalkan.',
        'Review the consequences before saving irreversible changes.',
      ),
      html: `<main class="panel stack"><div class="columns"><section><h2>${board ? t('Rencana', 'Planned') : t('Catatan', 'Notes')}</h2>${[t('Sketsa', 'Sketch'), t('Riset', 'Research'), t('Warna', 'Color')].map((name) => `<div class="row"><span>${name}</span><button class="soft">${board ? t('Pindah', 'Move') : t('Arsipkan', 'Archive')}</button></div>`).join('')}</section><section ${board ? '' : 'hidden'}><h2>${t('Selesai', 'Done')}</h2></section></div><button id="undo" disabled>${t('Urungkan', 'Undo')}</button><output></output></main>`,
      css: `.columns{display:grid;grid-template-columns:${board ? '1fr 1fr' : '1fr'};gap:1rem}.row{justify-content:space-between;padding:.4rem 0;border-top:1px solid var(--line)}h2{font-size:1.1rem}@media(max-width:410px){.columns{grid-template-columns:1fr}}`,
      js: `const [left,right]=document.querySelectorAll("section"),undo=document.querySelector("#undo"),out=document.querySelector("output"),stack=[]
    left.onclick=e=>{if(!e.target.matches("button"))return
      const row=e.target.parentElement
      stack.push({row,next:row.nextElementSibling})
      e.target.hidden=true;right.append(row);undo.disabled=false;undo.focus()
      out.textContent=row.firstElementChild.textContent+" ${t('dipindahkan.', 'moved.')}"}
    undo.onclick=()=>{if(!stack.length)return
      const {row,next}=stack.pop()
      left.insertBefore(row,next);const btn=row.querySelector("button")
      btn.hidden=false;btn.focus();undo.disabled=!stack.length
      out.textContent=row.firstElementChild.textContent+" ${t('dikembalikan.', 'restored.')}"}`,
    })),
  ),
]
