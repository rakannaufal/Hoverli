import { stage } from './motion.mjs'

// Give every diagram an equivalent description and its own visual grammar.
// The helpers run in the standalone example, in the same 480 × 256 space as stage().
const diagramTools = `
const panel="#ffffffbc"
function link(x,y,x2,y2,colour=blue,width=3){
 const angle=Math.atan2(y2-y,x2-x)
 line(x,y,x2,y2,width,colour)
 for(const delta of [-.48,.48])line(x2,y2,x2-10*cos(angle+delta),y2-10*sin(angle+delta),width,colour)
}
function tag(text,x,y,w=102,fill=blue,h=44,r=9){
 rect(x-w/2,y-h/2,w,h,fill,r)
 label(text,x,y,19,"#132033")
}
`

export function diagram(r) {
  const { g, n, t } = r
  const examples = [
    [
      t('Tim|Desain|Dev|QA|Sketsa|Kode|Uji', 'Team|Design|Dev|QA|Sketch|Code|Test'),
      t(
        'Desain menyiapkan sketsa, pengembang menulis kode, lalu QA menguji hasilnya. Setiap baris menunjukkan pemilik langkah.',
        'Design sketches, development builds, then QA tests. Each lane shows who owns that step.',
      ),
      `row(4,i=>label(w[i],60,31+62*i,18))
       row(3,i=>{line(18,62+i*62,460,62+i*62,1,dim);tag(w[4+i],164+i*120,93+i*62,101,i===2?light:blue)})
       link(214,93,231,153);link(334,155,351,215)
       row(3,i=>label(String(i+1).padStart(2,'0'),164+i*120,31,18))`,
    ],
    [
      'UI|API|DB|GET|SELECT|200',
      t(
        'Baca dari atas ke bawah. UI meminta data ke API. API membaca basis data lalu mengirim jawaban ke UI.',
        'Read from the top down. The UI requests data, the API queries the database, then returns a response.',
      ),
      `row(3,i=>{const x=60+180*i;tag(w[i],x,33,80);ctx.setLineDash([4,6]);line(x,60,x,236,2,dim);ctx.setLineDash([])})
       link(60,101,239,101);label(w[3],150,80)
       link(240,162,419,162);label(w[4],330,142)
       ctx.setLineDash([7,5]);line(420,184,250,184,2,blue);ctx.setLineDash([]);link(250,184,240,184)
       link(240,224,61,224,light);label(w[5],150,203)`,
    ],
    [
      t('Draf|Terbit|Setujui|Sunting', 'Draft|Live|Approve|Revise'),
      t(
        'Persetujuan mengubah draf menjadi terbit. Penyuntingan mengembalikannya ke draf.',
        'Approval makes a draft live. Editing returns it to draft.',
      ),
      `tag(w[0],85,128,122,blue,76,38);tag(w[1],395,128,122,light,76,38)
       line(85,88,85,61);line(85,61,395,61);link(395,61,395,87);label(w[2],240,35,20)
       line(395,168,395,195,3,light);line(395,195,85,195,3,light);link(85,195,85,169,light);label(w[3],240,220,20)`,
    ],
    [
      t('Proyek|Aset|nama|proyek_id', 'Project|Asset|name|project_id'),
      t(
        'Satu proyek bisa memiliki banyak aset. Kolom proyek_id mengacu pada ID proyek.',
        'One project may have many assets. The project_id field points to the project ID.',
      ),
      `for(const x of [104,376]){rect(x-81,41,162,171,panel);tag(w[Number(x>240)],x,65,162,x>240?blue:light);label("ID",x,120,20);line(x-63,144,x+63,144,1,blue);label(w[x>240?3:2],x,177,18)}
       line(185,120,240,120);line(240,120,240,177);line(240,177,295,177);line(200,110,200,130)
       for(const y of [162,192])line(271,177,295,y)
       label("1",212,92);label("N",271,147)`,
    ],
    [
      t('Form|Validasi|Simpan|Arsip|data|valid', 'Form|Validate|Save|Store|data|valid'),
      t(
        'Data dari formulir masuk ke pemeriksa. Hanya data valid yang ditulis ke penyimpanan.',
        'A form feeds a validator. Only valid data is written to the store.',
      ),
      `tag(w[0],65,80,102);tag(w[1],242,80,112,light,85,42);tag(w[2],413,80,104,blue,85,42)
       link(118,80,180,80);label(w[4],148,56,16);link(302,80,355,80);label(w[5],329,56,16)
       line(413,127,413,191);link(413,191,322,191)
       line(158,166,318,166,4,light);line(158,216,318,216,4,light);label(w[3],238,191,21)`,
    ],
    [
      t('Siap?|Ya|Belum|Kirim|Revisi', 'Ready?|Yes|No|Send|Revise'),
      t(
        'Ikuti satu jawaban. Kirim jika siap dan lakukan revisi jika belum siap.',
        'Follow one branch. Send when ready or revise when more work is needed.',
      ),
      `ctx.save();ctx.translate(240,63);ctx.scale(1.55,1);polygon(0,0,53,4,0,light);ctx.restore()
       label(w[0],240,63,18,"#132033")
       for(const [i,x] of [104,376].entries()){line(x,63,x<240?155:325,63);link(x,63,x,180);label(w[i+1],x+(i?-47:41),125);tag(w[i+3],x,210,146,i?blue:light)}`,
    ],
    [
      t('Jaringan|Gambar|Server|Kode|Lambat', 'Network|Images|Server|Code|Slow'),
      t(
        'Kelompok penyebab halaman lambat bertemu pada satu masalah. Telusuri tiap cabang sebelum menyimpulkan.',
        'Potential causes of a slow page join the same spine. Inspect each branch before deciding on the cause.',
      ),
      `link(28,128,340,128,light,5);tag(w[4],403,128,112,light)
       row(4,i=>{const x=i%2?222:72,y=i<2?58:198,s=i<2?1:-1;line(x,y,x+60,128,4);line(x+26,y+30*s,x-24,y+30*s,2);label(w[i],x,y-24*s,19)})`,
    ],
    [
      t('Gagal muat|ATAU|Tak ada jaringan|Kesalahan server', 'Load failed|OR|Offline|Server error'),
      t(
        'Salah satu kondisi sudah cukup untuk memicu kegagalan. Simpul ATAU menggabungkan dua kemungkinan.',
        'Either condition is sufficient to fail the load. The OR gate joins the two alternatives.',
      ),
      `tag(w[0],240,38,200,light);line(240,60,240,79)
       ring(240,112,32,3,light);label(w[1],240,112,19)
       line(240,145,240,165);line(122,165,358,165)
       row(2,i=>{const x=122+236*i;line(x,165,x,190);tag(w[2+i],x,212,217)})`,
    ],
    [
      t('Mulai|Sketsa|Naskah|Rilis', 'Start|Sketch|Copy|Ship'),
      t(
        'Dua pekerjaan paralel dimulai dari simpul 1. Keduanya harus selesai sebelum simpul 4 bisa dimulai.',
        'Two parallel tasks begin at node 1. Both must finish before node 4 can start.',
      ),
      `for(const y of [59,197]){link(96,128,207,y);link(273,y,383,128)}
       for(const [i,[x,y]] of [[63,128],[240,59],[240,197],[417,128]].entries()){
        dot(x,y,26,i===3?light:blue);label(i+1,x,y,21,"#132033");label(w[i],x,y+(i===1?-43:43),18)
       }`,
    ],
    [
      t('Mulai|A · 3 jam|B · 1 jam|C · 2 jam|Total 5 jam', 'Start|A · 3 h|B · 1 h|C · 2 h|Total 5 h'),
      t(
        'Jalur A lalu C membutuhkan lima jam. Tugas B yang paralel punya kelonggaran dua jam.',
        'Tasks A and C need five hours. Parallel task B has two hours of slack.',
      ),
      `link(120,107,180,53,light,5);link(298,53,358,107,light,5)
       link(120,134,180,185,blue,2);link(298,185,358,134,blue,2)
       tag(w[0],67,120,104,light);tag(w[1],240,52,114,light);tag(w[2],240,188,114);tag(w[3],413,120,104,light);label(w[4],240,120,22)`,
    ],
    [
      t(
        'Cari|Coba|Unduh|Kata kunci|Demo|ZIP|Bingung|Paham|Siap',
        'Find|Try|Download|Keywords|Demo|ZIP|Unsure|Clear|Ready',
      ),
      t(
        'Tiap kolom memasangkan tindakan, titik kontak, dan perasaan pengunjung saat menemukan sebuah demo.',
        'Each column aligns an action, a touchpoint and the visitor’s feeling when discovering a demo.',
      ),
      `row(3,i=>{const x=89+151*i;tag(w[i],x,49,135,i===1?light:blue);label(w[i+3],x,120,18);label(w[i+6],x,209,19);dot(x,163,8,light)})
       link(102,163,225,163);link(253,163,376,163)`,
    ],
    [
      t(
        'Pembaca|Layar|Server|Cari|Pilih|Hasil|Detail|Indeks|Paket',
        'Reader|Screen|Server|Find|Pick|Results|Details|Index|Package',
      ),
      t(
        'Di atas garis putus-putus terdapat tindakan yang terlihat. Baris server menunjukkan proses pendukungnya.',
        'Visible actions sit above the dashed line. The server lane shows the supporting work.',
      ),
      `row(3,i=>{label(w[i],71,50+78*i,18);for(const j of [0,1])tag(w[3+2*i+j],206+168*j,50+78*i,130,i===1?light:blue)})
       for(const x of [206,374]){link(x,74,x,101);link(x,152,x,180)}
       ctx.setLineDash([6,6]);line(16,167,464,167,2,light)`,
    ],
    [
      t(
        'Berkata|Berpikir|Melakukan|Merasa|Cari efek|Apa namanya?|Coba demo|Penasaran',
        'Says|Thinks|Does|Feels|Find an effect|What is it called?|Try a demo|Curious',
      ),
      t(
        'Pisahkan ucapan dan tindakan yang diamati dari pikiran dan emosi yang masih perlu dikonfirmasi.',
        'Separate observed words and actions from thoughts and feelings that still need confirmation.',
      ),
      `row(4,i=>{const x=122+236*(i%2),y=67+122*floor(i/2);rect(x-108,y-52,216,104,panel);label(w[i],x,y-19,19,blue);label(w[i+4],x,y+16,20)})`,
    ],
    [
      t(
        'Cari|Coba|Pakai|Nama|Video|Kode|Filter|Ulangi|ZIP',
        'Find|Try|Use|Name|Video|Code|Filter|Replay|ZIP',
      ),
      t(
        'Baca aktivitas utama ke kanan. Baris di bawahnya membagi pekerjaan menjadi dua rilis.',
        'Read the activities from left to right. The rows below split work into two releases.',
      ),
      `row(3,i=>{const x=113+i*143;tag(w[i],x,39,130);tag(w[i+3],x,115,116,light);tag(w[i+6],x,201,116,light)})
       label("1",24,115,18);label("2",24,201,18);ctx.setLineDash([7,5]);line(13,158,465,158)`,
    ],
    [
      t(
        'Pencarian|Akses|Alias|Filter|Kategori|Kontras|Fokus',
        'Search|Access|Aliases|Filters|Topics|Contrast|Focus',
      ),
      t(
        'Catatan serupa dikelompokkan berdasarkan tema. Pencarian memiliki tiga catatan dan akses memiliki dua.',
        'Group related observations by theme. Three notes concern search and two concern access.',
      ),
      `for(const [i,x] of [128,353].entries()){
        rect(x-106,24,212,208,panel);label(w[i],x,51,19)
        row(i?2:3,j=>tag(w[(i?5:2)+j],x,93+j*50,164,i?light:blue,40,4))
       }`,
    ],
    [
      t('Mulai|Kendala|Pulih', 'Start|Setback|Recovery'),
      t(
        'Pengalaman memburuk saat menemui kendala lalu pulih setelah solusi tersedia. Posisi vertikal menunjukkan perasaan.',
        'The experience declines at the setback and recovers after a solution. Height represents sentiment.',
      ),
      `line(48,107,457,107,2,dim);label("+",25,47,24);label("−",25,167,24)
       const xy=[[78,83],[240,169],[401,44]]
       ctx.beginPath();ctx.moveTo(78,83);ctx.bezierCurveTo(151,83,168,169,240,169);ctx.bezierCurveTo(321,169,322,44,401,44);ctx.strokeStyle=blue;ctx.lineWidth=5;ctx.stroke()
       xy.forEach(([x,y],i)=>{dot(x,y,10,light);label(w[i],x,218,19)})`,
    ],
    [
      t('Cari|Pilih|Unduh|Buka galeri|ZIP siap', 'Find|Pick|Download|Open gallery|ZIP ready'),
      t(
        'Satu jalur tanpa cabang menghubungkan pencarian, pemilihan, dan unduhan ZIP.',
        'A single path connects searching, choosing and downloading the ZIP.',
      ),
      `label(w[3],90,51,19);label(w[4],390,201,19);link(90,72,90,100);link(390,154,390,180)
       row(3,i=>tag(w[i],90+150*i,128,120,i===2?light:blue,49,24))
       link(154,128,175,128);link(304,128,325,128)`,
    ],
    [
      t('Daftar|Detail|Kode', 'List|Detail|Code'),
      t(
        'Bandingkan tiga layar kecil. Memilih baris membuka detail, lalu tab kode memperlihatkan sumbernya.',
        'Read the three small screens. A selected row opens details and the code tab reveals the source.',
      ),
      `row(3,i=>{const x=83+157*i;rect(x-55,29,110,151,dim,13);label(w[i],x,211,19)
        if(i===0)row(4,j=>rect(x-41,45+32*j,82,22,j===1?light:blue,4))
        if(i===1){rect(x-41,45,82,78);rect(x-41,139,82,22,light)}
        if(i===2)row(6,j=>line(x-38+(j%3)*9,50+21*j,x+26-7*(j%2),50+21*j,5,j%2?blue:light))
       });link(132,88,180,88,light);link(288,150,337,150,light)`,
    ],
    [
      t('Dampak|Usaha|Prioritas|Rencana|Sela|Tunda', 'Impact|Effort|Quick wins|Plan|Fill-ins|Defer'),
      t(
        'Dampak meningkat ke atas dan usaha meningkat ke kanan. Prioritaskan dampak besar dengan usaha kecil.',
        'Impact increases upward and effort to the right. Prioritize high impact with low effort.',
      ),
      `link(55,201,55,23);link(55,201,442,201)
       ctx.save();ctx.translate(26,112);ctx.rotate(-Math.PI/2);label(w[0],0,0);ctx.restore();label(w[1],252,228)
       row(4,i=>{const x=155+189*(i%2),y=69+85*floor(i/2)
        rect(x-90,y-38,180,76,i?dim:light);label(w[i+2],x,y,20,i?"#095f92":"#132033")})`,
    ],
    [
      t(
        'Temukan pola|Istilah asing|Sulit memilih|Alias|Contoh|Filter',
        'Find a pattern|New terms|Hard to choose|Aliases|Demos|Filters',
      ),
      t(
        'Mulai dari hasil yang diinginkan. Dua hambatan memunculkan tiga alternatif solusi yang bisa diuji.',
        'Start with the desired outcome. Two obstacles suggest three possible solutions to test.',
      ),
      `link(223,62,139,102);link(257,62,341,102);link(127,151,80,193);link(151,151,229,193);link(350,151,389,193)
       tag(w[0],240,39,213,light);tag(w[1],135,127,190);tag(w[2],345,127,190)
       row(3,i=>tag(w[3+i],82+158*i,217,136,light,40,20))`,
    ],
  ]
  const [words, explanation, script] = examples[(g - 4) * 10 + n]
  return {
    ...stage(r, 'const w=' + JSON.stringify(words.split('|')) + '\n' + diagramTools + script, {
      name: r.name + '. ' + explanation,
    }),
    task: t(
      'Amati susunan elemen pada ' + r.name + '.',
      'Read the ' + r.name + ' from its labels and connections.',
    ),
    why: explanation,
    simulation: true,
  }
}
