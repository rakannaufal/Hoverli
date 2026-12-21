import { stage } from './motion.mjs'

// Short, deterministic local streams. Play, poster and reduced motion draw
// the same state at a given progress, even when a chunk is skipped.
export function streaming(r) {
  const { t, n } = r
  const localized = (id, en) => JSON.stringify(t(id, en))
  const paper = JSON.stringify(r.colors?.stage || '#072c26')
  function example(task, result, why, body, poster, init = '') {
    return {
      ...stage(r, body, { init, poster, drawsText: n !== 5, name: r.name + '. ' + result }),
      task,
      result,
      why,
      simulation: true,
    }
  }
  if (n === 0)
    return example(
      t(
        'Ikuti kata yang muncul di ujung kalimat.',
        'Follow the words arriving at the end of each sentence.',
      ),
      t(
        'Tiga baris tetap di tempat saat kata baru masuk.',
        'All three lines stay in place as new words arrive.',
      ),
      t(
        'Teks bisa mulai dibaca sebelum jawaban lengkap.',
        'Readers can start before the entire reply arrives.',
      ),
      `const lines = ${localized(['Buka Galeri.', 'Ketik ciri geraknya.', 'Lalu coba demonya.'], ['Open Gallery.', 'Describe the motion.', 'Then try the demo.'])}
      let remaining=1+floor(p*8)
      ctx.font='700 29px "Plus Jakarta Sans",sans-serif'
      ctx.textBaseline="middle"
      for(const [i,lineText] of lines.entries()){
        const words=lineText.split(" ")
        const count=min(remaining,words.length)
        const text=words.slice(0,count).join(' ')
        ctx.fillStyle=count===remaining?light:blue
        ctx.fillText(text,38,67+i*61)
        if(remaining===count){
          if(p<.97)box(45+ctx.measureText(text).width,52+i*61,3,31,light)
          break
        }
        remaining-=count
      }`,
      0.55,
    )
  if (n === 1)
    return example(
      t(
        'Perhatikan perubahan saat satu blok selesai dikirim.',
        'Watch each block take shape once its syntax is complete.',
      ),
      t('Judul dan dua butir daftar telah diformat.', 'A heading and two list items are formatted.'),
      t(
        'Posisi baca tetap terjaga saat blok terakhir disusun.',
        'The last block can change without moving completed lines.',
      ),
      `const blocks=${localized(['# Galeri', '- Foto', '- Video'], ['# Gallery', '- Photos', '- Videos'])}
      const phase=p*3.5
      blocks.forEach((block,i)=>{
        const part=min(1,max(0,phase-i))
        if(!part)return
        const y=62+65*i
        ctx.font='700 25px "Plus Jakarta Sans",sans-serif'
        ctx.textBaseline="middle"
        ctx.fillStyle=light
        if(part<.87){
          ctx.fillText(block.slice(0,1+floor(part*block.length/.87)),50,y)
        }else if(block.startsWith('# ')){
          ctx.font='800 40px "Plus Jakarta Sans",sans-serif'
          ctx.fillText(block.slice(2),44,y)
          line(46,95,428,95,2,dim)
        }else{
          dot(58,y,6)
          ctx.fillStyle=blue
          ctx.fillText(block.slice(2),85,y)
        }
      })`,
      0.72,
    )
  if (n === 2)
    return example(
      t(
        'Bandingkan baris CSS yang masuk dengan susunan balok.',
        'Match each incoming CSS line to the layout of the tiles.',
      ),
      t(
        'Tiga balok membentuk satu baris dengan jarak 16 piksel.',
        'Three tiles form a row with a 16-pixel gap.',
      ),
      t(
        'Pisahkan kode yang baru lengkap dari teks yang masih dikirim.',
        'Separate complete declarations from code still arriving.',
      ),
      `const lines=['.row {','  display: flex;','  gap: 16px;','}']
      const progress=p*4.15
      line(286,30,286,226,2,dim)
      lines.forEach((text,i)=>{
        const part=min(1,max(0,progress-i))
        if(!part)return
        label(i+1,28,51+i*50,18,blue)
        ctx.font='bold 20px monospace'
        ctx.textAlign='left'
        ctx.fillStyle=part<1?light:blue
        ctx.fillText(text.slice(0,Math.ceil(part*text.length)),52,51+i*50)
      })
      const rowReady=progress>=2,gap=progress>=3?16:0
      row(3,i=>rect(rowReady?362+(i-1)*(36+gap):362,rowReady?104:56+i*48,36,48,i===1?light:blue,6))`,
      0.79,
    )
  if (n === 3)
    return example(
      t(
        'Amati kapan nomor acuan muncul setelah pernyataan.',
        'Notice when the citation number follows its sentence.',
      ),
      t(
        'Setiap rasio terhubung ke ukuran berkas yang mendukungnya.',
        'Each ratio is linked to its source dimensions.',
      ),
      t(
        'Nomor yang sama pada klaim dan sumber memudahkan pemeriksaan.',
        'Matching numbers let readers check each claim against its source.',
      ),
      `const copy=${localized(['Rasio sampul 3:2', 'Rasio ikon 1:1'], ['Cover ratio 3:2', 'Icon ratio 1:1'])}
      const files=['cover.webp   900 × 600','icon.webp     600 × 600']
      for(let i=0;i<2;i++){
        const phase=min(1,max(0,p*2.3-i))
        if(!phase)continue
        const y=41+i*51
        label(copy[i].slice(0,Math.ceil(phase*1.65*copy[i].length)),193,y,25,blue)
        if(phase<.7)continue
        label('['+(i+1)+']',355,y-7,19,light)
        line(47,132,433,132,2,dim)
        label('['+(i+1)+']',78,166+i*41,19,light)
        label(files[i],257,166+i*41,20,blue)
      }`,
      0.8,
    )
  if (n === 4)
    return example(
      t(
        'Bandingkan batas data masuk dan posisi putar pada simulasi tanpa suara.',
        'Compare the buffer edge and the playhead in this silent simulation.',
      ),
      t(
        'Pemutaran mulai setelah potongan pertama tersedia.',
        'Playback starts after the first chunk arrives.',
      ),
      t(
        'Jarak antara data yang siap dan posisi putar menunjukkan cadangan saat koneksi melambat.',
        'The distance between buffered and played audio shows the reserve for a slow connection.',
      ),
      `const loaded=min(6,1+floor(p*6)), played=max(0,(p-.14)/.86)
      label(${localized('Tersedia', 'Buffered')}+'   '+loaded+'/6',129,42,20,blue)
      label(${localized('Diputar', 'Played')}+'   '+round(100*played)+'%',353,42,20,light)
      row(6,i=>rect(36+i*69,76,62,6,i<loaded?blue:dim,3))
      row(66,(i,k)=>{
        const h=8+abs(47*sin(i*.52)*cos(i*.17))
        line(37+6.2*i,164-h,37+6.2*i,164+h,3.5,k<played?light:k<loaded/6?blue:dim)
      })
      const head=36+407*played
      line(head,98,head,226,3,light)
      dot(head,98,6,light)`,
      0.6,
    )
  if (n === 5)
    return example(
      t(
        'Perhatikan tepi gunung saat resolusi pratinjau bertambah.',
        'Follow the ridge as the preview resolution increases.',
      ),
      t(
        'Garis gunung dan pantulan menggantikan blok warna awal.',
        'Sharp peaks and reflections replace the initial blocks.',
      ),
      t(
        'Pratinjau kasar memungkinkan pemeriksaan komposisi lebih awal.',
        'A coarse preview lets readers judge the composition early.',
      ),
      `const step=min(6,floor(7*p)), scale=2**step
      sample.width=15*scale
      sample.height=8*scale
      sample.getContext('2d').drawImage(scene,0,0,sample.width,sample.height)
      ctx.imageSmoothingEnabled=false
      ctx.drawImage(sample,0,0,480,256)`,
      0.44,
      `const scene=document.createElement('canvas'),sample=document.createElement('canvas')
      scene.width=960;scene.height=512
      const brush=scene.getContext('2d')
      brush.scale(2,2)
      const sky=brush.createLinearGradient(0,0,0,182)
      sky.addColorStop(0,blue);sky.addColorStop(1,light)
      brush.fillStyle=sky;brush.fillRect(0,0,480,256)
      brush.fillStyle='#fff'
      brush.beginPath();brush.arc(321,99,50,0,tau);brush.fill()
      brush.fillStyle=${paper}
      brush.save()
      brush.beginPath();brush.rect(0,0,480,186);brush.clip()
      for(let j=0;j<3;j++){
        brush.globalAlpha=.36+j*.31
        brush.beginPath();brush.moveTo(0,186)
        for(let i=0;i<=9;i++)brush.lineTo(i*54,82+j*38+38*sin(i*1.79+j)+9*cos(3*i))
        brush.lineTo(480,186);brush.fill()
      }
      brush.restore()
      for(let i=0;i<50;i++){
        brush.globalAlpha=.4+.45*cos(i)
        brush.fillRect((i*73)%480,186+(i*51)%70,16+50*abs(cos(i)),1.8)
      }`,
    )
  if (n === 6)
    return example(
      t(
        'Ikuti urutan alat saat sebuah foto diproses.',
        'Follow the sequence of tools that process a photo.',
      ),
      t('Hasil tiap alat diteruskan ke alat berikutnya.', 'Each tool passes its result to the next.'),
      t(
        'Penanda langkah membedakan pekerjaan berjalan dari hasil yang sudah tersedia.',
        'Step indicators distinguish work in progress from available results.',
      ),
      `const steps=${localized(['Cari', 'Pilih', 'Pangkas', 'Ekspor'], ['Find', 'Select', 'Crop', 'Export'])}
      const ends=['12','03','1:1','WebP']
      const work=p*4.45
      row(4,i=>{
        const y=44+i*56,done=work>=i+1,active=i<=work&&!done
        if(i<3)line(65,y,65,y+56,3,done?blue:dim)
        dot(65,y,18,${paper})
        if(done){dot(65,y,16);line(58,y,63,y+5,3,${paper});line(63,y+5,73,y-6,3,${paper})}
        else ring(65,y,14,4,active?light:blue,active?max(.35,tau*(work-i)):tau)
        label(steps[i],184,y,23,active?light:blue)
        if(done)label(ends[i],382,y,21,light)
        if(active)rect(334,y-4,10+85*(work-i),8,light,4)
      })`,
      0.57,
    )
  return example(
    t(
      'Perhatikan koreksi kata terakhir sebelum transkrip dikunci.',
      'Watch the last word change before the transcript is confirmed.',
    ),
    t(
      'Kata sementara diganti tanpa mengubah awal kalimat.',
      'The provisional word changes while the start stays in place.',
    ),
    t(
      'Pisahkan bagian pasti dari perkiraan agar pembaca dapat mengikuti koreksi.',
      'Distinguish confirmed speech from a tentative ending so readers can follow corrections.',
    ),
    `const versions=${localized(['ban', 'bantu', 'Bandung'], ['pan', 'panel', 'panels'])}
    const final=p>=.72
    const word=versions[p<.34?0:final?2:1]
    row(42,i=>{
      const h=5+22*abs(cos(i*.41)*sin(i*.73))
      line(55+i*9,56-h,55+i*9,56+h,4,i/42<=p?blue:dim)
    })
    label(${localized('Kirim ke', 'Review the')},140,135,31,blue)
    label(word,314,135,31,final?blue:light)
    if(!final)row(13,i=>dot(254+i*10,164,2,light))
    label(final?${localized('Terkonfirmasi', 'Confirmed')}:${localized('Sementara', 'Provisional')},X,209,19,light)`,
    0.54,
  )
}
