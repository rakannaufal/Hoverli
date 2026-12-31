import { stage } from './motion.mjs'

// Simulate envelopes and levels on synthetic samples. No audio device or playback.
export function audioEditor(r) {
  const { g, n, t } = r
  const channels = `
function strip(y,height,gain,colour=blue,phase=0){
 row(100,(i,f)=>{
  const x=66+i*3.5
  const envelope=abs(sin(f*16+phase)*cos(f*27-phase))
  const d=height*envelope*gain(f)
  line(x,y-d,x,y+d,2.5,typeof colour==="function"?colour(f):colour)
 })
}
`
  const [label, description, body, reset] = [
    [
      t('Titik potong', 'Trim start'),
      t(
        'Garis tegak menunjukkan awal klip. Area redup di sebelah kiri dibuang.',
        'The playhead marks the new start. The dimmed area on its left is discarded.',
      ),
      `const start=.85*p,x=66+350*start
       strip(128,58,()=>1,f=>f<start?dim:blue)
       line(x,50,x,211,4,light);tagHandle(x)
       function tagHandle(x){rect(x-9,38,18,23,light,6)}
       line(x,213,416,213,5,light);label((10*start).toFixed(1)+" s",x,24)`,
    ],
    [
      t('Durasi fade in', 'Fade-in length'),
      t(
        'Pegangan mengendalikan waktu yang dibutuhkan sinyal untuk mencapai amplitudo penuh.',
        'The handle controls how long the signal takes to reach full amplitude.',
      ),
      `const edge=.08+.92*p,x=66+350*edge
       strip(Y,75,f=>min(1,f/edge))
       line(66,Y,x,46,3,light);line(x,46,416,46,3,light);dot(x,46,9,light)
       line(66,Y,x,210,2,dim);line(x,210,416,210,2,dim)
       label((5*edge).toFixed(1)+" s",X,232)`,
    ],
    [
      t('Posisi potong', 'Cut position'),
      t(
        'Garis tipis mengikuti posisi pilihan. Titik tebal menempel pada perpotongan terdekat dengan garis nol.',
        'The thin line tracks your input. The solid marker snaps to the nearest zero crossing.',
      ),
      `const x=60+360*p,snap=60+45*round(8*p)
       line(48,Y,432,Y,2,dim);line(x,38,x,211,2,blue)
       row(360,i=>line(60+i,Y-64*sin(i*Math.PI/45),61+i,Y-64*sin((i+1)*Math.PI/45),3))
       line(snap,46,snap,209,4,light);dot(snap,Y,8,light)
       label("0",28,Y);label(round(8*p)*25+" ms",X,232)`,
    ],
    [
      t('Pita frekuensi', 'Frequency band'),
      t(
        'Kotak memilih satu rentang frekuensi selama dua detik. Frekuensi tinggi berada di atas.',
        'The box selects a frequency band within a two-second window. Higher frequencies sit at the top.',
      ),
      `row(45,i=>row(17,j=>{ctx.globalAlpha=.15+.8*abs(sin(i*.25+j*.32)*cos(.23*i*j));box(76+8*i,34+10*j,7,9,blue)}))
       ctx.globalAlpha=1;ctx.strokeStyle="#fff";ctx.lineWidth=3;ctx.strokeRect(196,151-116*p,120,51)
       label("kHz",41,30,16);label("8",45,62);label("0",45,198)
       label("2 s",196,230);label("4 s",316,230)`,
    ],
    [
      t('Ambang hening', 'Silence threshold'),
      t(
        'Bagian di bawah ambang diberi penanda mendatar. Naikkan ambang untuk mendeteksi lebih banyak jeda.',
        'A horizontal bar flags each section below the threshold. Raise it to detect quieter gaps.',
      ),
      `const levels=[.7,.18,.8,.03,.52,.28,.64],threshold=p*.83
       levels.forEach((v,i)=>{const x=56+53*i,quiet=v<threshold;row(13,j=>{const h=88*v*(.5+.5*abs(cos(i*7+j*.43)));line(x+4*j,Y-h,x+4*j,Y+h,2,quiet?dim:blue)})
        if(quiet)line(x,228,x+46,228,5,light)})
       ctx.setLineDash([6,6]);for(const sign of [-1,1])line(44,Y+sign*threshold*88,433,Y+sign*threshold*88,2,light)`,
    ],
    [
      t('Puncak target', 'Target peak'),
      t(
        'Penguatan yang sama diterapkan pada semua sampel agar puncak tertinggi tepat mencapai batas pilihan.',
        'A constant gain brings the highest sample to the selected peak without changing relative dynamics.',
      ),
      `const peak=round(18+56*p)
       const samples=Array.from({length:100},(_,i)=>abs(sin(i*.16)*cos(i*.27)))
       const highest=max(...samples)
       strip(Y,peak,()=>1/highest)
       for(const sign of [-1,1])line(48,Y+sign*peak,432,Y+sign*peak,2,light)
       label((20*Math.log10(peak/80)).toFixed(1)+" dBFS",X,27,20)`,
    ],
    [
      t('Pemerataan RMS', 'RMS matching'),
      t(
        'Dua rekaman disamakan berdasarkan RMS, perkiraan energi sinyal. Simulasi ini tidak mengukur LUFS.',
        'Two clips converge on the same RMS, a proxy for signal energy. This preview does not measure LUFS.',
      ),
      `const rms=(phase)=>sqrt(Array.from({length:100},(_,i)=>(sin(i*.16+phase)*cos(i*.27-phase))**2).reduce((s,v)=>s+v,0)/100)
       for(const [i,gain] of [46,15].entries()){
        const y=67+120*i,level=gain*(1-p)+17*p/rms(i)
        label(i?"B":"A",32,y,20);strip(y,level,()=>1,i?blue:light,i)
        line(66,y+48,66+13*level*rms(i),y+48,5,i?blue:light)
       }`,
    ],
    [
      t('Lama tumpang tindih', 'Overlap length'),
      t(
        'Selama kedua klip bertumpuk, penguatan A berkurang saat B bertambah.',
        'During the overlap, clip A fades out while clip B fades in.',
      ),
      `const duration=.1+.8*p,start=(1-duration)/2,end=1-start
       label("A",32,72);label("B",32,186)
       strip(72,39,f=>max(0,min(1,(end-f)/duration)),blue)
       strip(186,39,f=>max(0,min(1,(f-start)/duration)),light,1.9)
       const left=66+start*350,right=66+end*350
       line(left,38,right,109);line(left,219,right,150,3,light)
       for(const x of [left,right])line(x,25,x,231,2,dim)`,
    ],
    [
      t('Awal sampel', 'Sample start'),
      t(
        'Pilih sepotong latar di bagian awal. Batang di bawah menunjukkan energi pita sampel tersebut.',
        'Select a quiet sample near the start. The bars below show the sampled band energy.',
      ),
      `const start=.4*p,x=66+350*start
       strip(80,49,f=>f<.58?.22:1,f=>f>=start&&f<start+.16?light:blue)
       ctx.lineWidth=3;ctx.strokeStyle=light;ctx.strokeRect(x,28,56,104)
       row(18,i=>{const h=9+52*abs(sin(.21*i+4*p)*cos(.41*i+2*p));rect(66+19.6*i,224-h,14,h,i<4?light:blue,3)})`,
    ],
    [
      t('Level kanal A', 'Channel A level'),
      t(
        'Penggeser A hanya mengubah kanal A. Level B dan C tetap sebagai pembanding.',
        'Only channel A follows its fader. B and C stay fixed for comparison.',
      ),
      `for(const [i,v] of [p,.72,.48].entries()){
        const x=108+132*i;label("ABC"[i],x,30,20)
        line(x-15,63,x-15,212,6,dim);line(x-15,212,x-15,212-149*v,6,i?blue:light)
        rect(x-37,204-149*v,44,16,i?blue:light,5)
        row(14,j=>box(x+21,206-j*11,15,7,j<round(14*v)?blue:dim))
       }`,
    ],
    [
      t('Panorama stereo', 'Stereo pan'),
      t(
        'Putar kenop dari kiri ke kanan. Di tengah, kedua kanal mendapat amplitudo yang sama.',
        'Pan left to right. Both channels have equal amplitude in the middle.',
      ),
      `const angle=Math.PI*(1+p),left=cos(p*Math.PI/2),right=sin(p*Math.PI/2)
       ring(X,150,81,9,dim,2*Math.PI,Math.PI);ring(X,150,81,9,light,angle,Math.PI)
       dot(X,150,64,blue);line(X,150,X+49*cos(angle),150+49*sin(angle),6,"#132033")
       for(const [i,v] of [left,right].entries()){const x=i?407:73;label(i?"R":"L",x,39,21);rect(x-11,61,22,149,dim);if(v>.01)rect(x-11,210-149*v,22,149*v,light)}`,
    ],
    [
      t('Solo kanal B', 'Solo channel B'),
      t(
        'Saat Solo aktif, hanya gelombang B yang masuk ke campuran. A dan C tetap terlihat sebagai garis redup.',
        'With Solo on, only waveform B reaches the mix. A and C remain visible as dim lines.',
      ),
      `row(3,i=>{const y=48+80*i,off=p&&i!==1
       label("ABC"[i],35,y,20)
       if(off)line(66,y,66+99*3.5,y,3,dim);else strip(y,33,()=>1,i===1?light:blue,i)
       if(i===1){rect(428,y-18,34,36,p?light:dim,7);label("S",445,y,20,p?"#132033":"#095f92")}})`,
      t('Semua kanal', 'All channels'),
    ],
    [
      t('Kirim ke efek', 'Effect send'),
      t(
        'Sinyal asli tetap di level awal. Salinan yang dikirim ke efek mengikuti kontrol.',
        'The original stays at its starting level. The copy sent to the effect follows the control.',
      ),
      `label("A",40,64);label("FX",40,191);strip(64,44,()=>1)
       line(66,126,414,126,2,dim);strip(191,49,()=>p,light)
       line(425,64,448,64);line(448,64,448,191);line(448,191,425,191)`,
    ],
    [
      t('Frekuensi tengah', 'Centre frequency'),
      t(
        'Geser frekuensi tengah pada sumbu logaritmik. Pita sempit mendapat penguatan paling besar di titik tengah.',
        'Sweep the centre along a logarithmic axis. The narrow band peaks at its centre.',
      ),
      `const f=20*pow(1000,p)
       row(4,i=>{line(54+124*i,56,54+124*i,198,2,dim);label(["20","200","2k","20k"][i],54+124*i,218,17)})
       line(54,156,426,156,2,dim)
       const curve=x=>156-82*Math.exp(-.5*pow((x/372-p)/.086,2))
       row(372,i=>line(54+i,curve(i),55+i,curve(i+1),3))
       dot(54+372*p,74,8,light);label(round(f)+" Hz",240,28,20)`,
    ],
    [
      t('Waktu dengung', 'Decay time'),
      t(
        'Sesudah impuls awal, ekor dengung menyusut secara bertahap. Sinyal memudar lebih lambat saat durasinya ditambah.',
        'After the initial impulse the reverb tail decays gradually. A longer decay makes it recede more slowly.',
      ),
      `const rate=1+6*(1-p)
       line(54,37,54,219,6,light)
       row(111,i=>{const h=89*Math.exp(-rate*i/110),x=65+3.25*i
        line(x,Y-h*abs(cos(43*i)),x,Y+h*abs(sin(36*i)),2.5)
        dot(x,Y-h,1.6,light)})`,
    ],
    [
      t('Umpan balik', 'Feedback'),
      t(
        'Setiap gema menerima sebagian amplitudo gema sebelumnya. Jeda antarpantulan tetap.',
        'Each echo receives a fraction of the previous echo’s amplitude. Echo spacing stays fixed.',
      ),
      `row(6,i=>{const x=39+i*70,h=80*pow(p*.9,i)
       row(13,j=>{const d=h*abs(sin(j*.54))*Math.exp(-j*.1);line(x+j*4,Y-d,x+j*4,Y+d,3,i?blue:light)})
       label("+"+i*80,x+23,221,16)})
       label("ms",X,26,17)`,
    ],
    [
      t('Level keluaran', 'Output level'),
      t(
        'Level sumber A dan B tetap. Fader utama mengatur gabungan kedua kanal pada jalur MIX.',
        'Source levels A and B stay fixed. The master fader changes their combined MIX output.',
      ),
      `for(const [i,v] of [.63,.86].entries()){
        const y=42+52*i;label("AB"[i],50,y)
        line(86,y,427,y,13,dim);line(86,y,86+341*v,y,13,blue)
       }
       label("MIX",45,160,18)
       row(30,i=>box(85+11.6*i,146,8,28,i<round(p*30*.745)?light:dim))
       line(86,213,426,213,4,blue);rect(77+340*p,195,18,36,light,4)`,
    ],
    [
      t('Balik polaritas', 'Invert polarity'),
      t(
        'Gelombang B dicerminkan terhadap garis nol. Nilai positif menjadi negatif tanpa mengubah waktu.',
        'Wave B is reflected across the zero line. Positive values become negative without a time shift.',
      ),
      `row(2,i=>{const y=70+i*116,sign=i&&p?-1:1;label(i?"B":"A",34,y)
       line(64,y,432,y,2,dim);const signal=j=>y-sign*37*sin(j*Math.PI/90)
       row(360,j=>line(67+j,signal(j),68+j,signal(j+1),4,i?light:blue))})`,
      t('Pulihkan polaritas', 'Restore polarity'),
    ],
  ][9 * (g - 6) + n]
  return {
    ...stage(r, (body.includes('strip(') ? channels : '') + body, {
      name: r.name + '. ' + description,
      label,
      switchLabels: reset ? [label, reset] : undefined,
    }),
    why: description,
    simulation: true,
  }
}
