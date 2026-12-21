import { esc, toggle } from './kit.mjs'

// Define the source data once. The downloaded example applies the operation and
// builds the resulting table, so the learner can change the sample values.
const q = JSON.stringify
function operation({ g, n, t }) {
  const id = t('Kode', 'Code'),
    time = t('Bulan', 'Month'),
    value = t('Nilai', 'Value')
  const source = [
    [id, time, value],
    ['A', 'Jan', 64],
    ['B', 'Feb', 32],
  ]
  const sheet = (action, run, config = {}) => ({ action, run, source, ...config })
  if (g === 0)
    return [
      sheet(t('Sematkan B', 'Pin B'), 'rows.unshift(rows.pop());mark(0);table.className="pinned"'),
      sheet(t('Gandakan A', 'Duplicate A'), 'rows.splice(1,0,[...rows[0]]);mark(1)'),
      sheet(t('Sisipkan B', 'Insert B'), 'rows.splice(1,0,["B","Feb",32]);mark(1)', {
        source: [source[0], source[1], ['C', 'Mar', 72]],
      }),
      sheet(
        t('Tandai B', 'Mark B'),
        `mark(1);table.className="removed";note=${q(t('B masih bisa dipulihkan.', 'B can still be restored.'))}`,
      ),
      sheet(t('Kunci A', 'Lock A'), `mark(0);note=${q(t('Nilai A terkunci.', 'Value A is locked.'))}`, {
        edit: true,
        hint: t('Coba ubah nilai A.', 'Edit the value for A.'),
      }),
      sheet(t('Perbesar baris', 'Expand rows'), 'table.className="tall"'),
      sheet(
        t('Urutkan dan nomori', 'Sort and number'),
        'rows.sort((a,b)=>a[2]-b[2]);headers.unshift("#");rows.forEach((row,i)=>{row.unshift(i+1);mark(i,0)})',
      ),
      sheet(
        t('Gabungkan', 'Merge'),
        'rows=[[rows.map(row=>row[0]).join(" + "),"Q1",rows.reduce((sum,row)=>sum+row[2],0)]];mark(0)',
      ),
      sheet(
        t('Periksa nilai', 'Check values'),
        `const errors=rows.filter((row,i)=>{if(row[2]>=40)return false;mark(i,2);return true});note=errors.length+${q(t(' nilai di bawah 40', ' value below 40'))}`,
      ),
    ][n]
  if (g === 1)
    return [
      sheet(
        t('Sesuaikan lebar', 'Fit columns'),
        'table.className="fit";rows.forEach((_,i)=>mark(i,1))',
        {
          source: [
            [id, t('Proyek', 'Project'), value],
            ['A', 'Studio Atlas', 64],
            ['B', 'UI', 32],
          ],
          style:
            'table:not(.fit) td:nth-child(2){overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.fit{table-layout:auto}',
        },
      ),
      sheet(
        t('Ubah ke tanggal', 'Convert to dates'),
        `rows.forEach((row,i)=>{
   const day=new Date(row[1]+'T00:00:00Z')
   row[1]=day.toLocaleDateString(${q(t('id-ID', 'en-GB'))},{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})
   mark(i,1)
 });headers[1]=${q(t('Tanggal', 'Date'))}`,
        {
          source: [
            [id, t('Teks', 'Text')],
            ['A', '2026-01-23'],
            ['B', '2026-02-28'],
          ],
        },
      ),
      sheet(
        t('Hitung dua kali', 'Calculate double'),
        'headers.push("×2");rows.forEach((row,i)=>{row.push(row[2]*2);mark(i,3)})',
      ),
      sheet(
        t('Ringkas kolom', 'Collapse details'),
        'headers.splice(1,1);rows.forEach(row=>row.splice(1,1))',
      ),
      sheet(
        t('Pisahkan tanggal', 'Split dates'),
        `headers.splice(1,1,${q(t('Hari', 'Day'))},${q(time)});rows.forEach((row,i)=>{row.splice(1,1,...row[1].split("-"));mark(i,1);mark(i,2)})`,
        {
          source: [
            [id, t('Tanggal', 'Date')],
            ['A', '01-Jan'],
            ['B', '02-Feb'],
          ],
        },
      ),
      sheet(
        t('Gabungkan kolom', 'Merge columns'),
        'headers.splice(0,2,headers.slice(0,2).join(" + "));rows.forEach((row,i)=>{row.splice(0,2,row.slice(0,2).join(" · "));mark(i,0)})',
      ),
      sheet(
        t('Ringkas nilai', 'Summarize values'),
        `const values=rows.map(row=>row[2]);headers=["Min",${q(t('Rerata', 'Mean'))},"Max"];rows=[[Math.min(...values),values.reduce((sum,v)=>sum+v,0)/values.length,Math.max(...values)]];mark(0,1)`,
      ),
      sheet(
        t('Definisi nilai', 'Define value'),
        `rows.forEach((_,i)=>mark(i,2));note=${q(t('Nilai menghitung unduhan per bulan.', 'Value counts downloads per month.'))}`,
      ),
    ][n]
  if (g === 2)
    return [
      sheet(t('Isi ke bawah', 'Fill down'), 'rows[1][2]=rows[0][2];mark(1,2)', {
        drag: true,
        source: [source[0], source[1], ['B', 'Feb', '']],
      }),
      sheet(
        t('Lanjutkan deret', 'Extend series'),
        'const step=rows[1][2]-rows[0][2];rows.push(["C","Mar",rows[1][2]+step]);mark(2,2)',
        { source: [source[0], ['A', 'Jan', 10], ['B', 'Feb', 20]] },
      ),
      sheet(t('Tempel format A', 'Paste A format'), 'table.className="percent";mark(1,2)', {
        source: [source[0], ['A', 'Jan', '64%'], ['B', 'Feb', 32]],
        style: '.percent tr:nth-child(2) td:last-child:after{content:"%"}',
      }),
      sheet(t('Satukan sel', 'Merge cells'), 'table.className="merged";mark(0,1)', {
        source: [source[0], source[1], ['B', 'Jan', 32]],
        merge: true,
      }),
      sheet(
        t('Buka catatan', 'Show note'),
        `mark(1,2);note=${q(t('B · Data Februari masih sementara.', 'B · February data is provisional.'))}`,
      ),
      sheet(
        t('Periksa daftar', 'Check list'),
        `const valid=['Jan','Feb','Mar'];rows.forEach((row,i)=>{if(!valid.includes(row[1]))mark(i,1)});note=${q(t('Pilihan sah', 'Allowed'))}+' · '+valid.join(', ')`,
        { source: [source[0], source[1], ['B', 'Fev', 32]] },
      ),
      sheet(
        t('Lihat dependensi', 'Trace dependents'),
        `mark(0,2);mark(2,2);note='C = A + B · '+rows[0][2]+' + '+rows[1][2]`,
        { source: [...source, ['C', 'Q1', 96]] },
      ),
      sheet(t('Lihat rumus', 'Show formula'), 'rows[1][2]="= C1 / 2";mark(1,2)', { formula: true }),
      sheet(t('Bungkus teks', 'Wrap text'), 'table.className="wrap";mark(0,1)', {
        source: [
          [id, t('Catatan', 'Note')],
          ['A', t('Pembaruan terakhir Januari 2026', 'Last update in January 2026')],
          ['B', 'QA'],
        ],
        style:
          'table:not(.wrap) td:last-child{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      }),
      sheet(
        t('Ubah nilai A', 'Edit value A'),
        `rows[0][2]+=1;mark(0,2);table.className="dirty";note=${q(t('Satu perubahan belum disimpan.', 'One unsaved change.'))}`,
        { style: '.dirty .changed:after{content:" ●"}' },
      ),
    ][n]
  const samples = [
    [
      t('Cari data kosong', 'Find empty cells'),
      ['B', 'Feb', null],
      `rows.forEach((row,i)=>row.forEach((v,j)=>{if(v===null){row[j]="∅";mark(i,j)}}));note=${q(t('∅ berarti data kosong.', '∅ means no value.'))}`,
    ],
    [
      t('Sorot pencilan', 'Flag outliers'),
      ['B', 'Feb', 999],
      `rows.forEach((row,i)=>{if(row[2]>100)mark(i,2)});note=${q(t('Rentang yang diharapkan 0–100.', 'Expected range 0–100.'))}`,
    ],
    [
      t('Bandingkan skema', 'Compare schemas'),
      ['B', 'Feb', 32],
      `headers.push("v2");rows.forEach((row,i)=>{row.push(i?"UI":"QA");mark(i,3)});note=${q(t('Satu kolom baru pada versi 2.', 'One new field in version 2.'))}`,
    ],
    [
      t('Cari duplikat', 'Find duplicates'),
      ['B', 'Jan', 64],
      `const seen=new Map();rows.forEach((row,i)=>{const key=row.slice(1).join('|');if(seen.has(key)){mark(seen.get(key));mark(i);note=${q(t('Bulan dan nilai sama.', 'Month and value match.'))}}seen.set(key,i)});`,
    ],
    [
      t('Cek usia data', 'Check freshness'),
      ['B', 'Feb', 32],
      `headers[1]=${q(t('Usia', 'Age'))};rows.forEach((row,i)=>{const minutes=(Date.parse("2026-05-04T09:00Z")-Date.parse("2026-05-04T"+row[1]+"Z"))/60000;row[1]=minutes+" min";if(minutes>30)mark(i,1)})`,
    ],
    [
      t('Cocokkan jumlah', 'Reconcile counts'),
      ['B', 'Feb', 32],
      `const count=rows.length;rows.push(["Σ",count+" / 3","!"]);mark(count);note=${q(t('Satu dari tiga baris belum masuk.', 'One of three rows is missing.'))}`,
    ],
    [
      t('Ganti data kosong', 'Replace nulls'),
      ['B', 'Feb', null],
      `rows.forEach((row,i)=>{if(row[2]===null){row[2]=0;mark(i,2)}});note=${q(t('Nilai kosong diganti dengan nol.', 'Empty values are now zero.'))}`,
    ],
    [
      t('Hapus spasi', 'Trim spaces'),
      ['B', '  Feb  ', 32],
      `const raw=rows[1][1];rows[1][1]=raw.trim();mark(1,1);note=raw.length-rows[1][1].length+${q(t(' spasi dihapus.', ' spaces removed.'))}`,
    ],
    [
      t('Periksa tipe', 'Check types'),
      ['B', 'Feb', 'abc'],
      `rows.forEach((row,i)=>{if(!Number.isFinite(row[2]))mark(i,2)});note=${q(t('Kolom nilai harus berupa angka.', 'Value must be numeric.'))}`,
    ],
    [
      t('Periksa tanggal', 'Check dates'),
      ['B', '2026-02-31', 32],
      `rows.forEach((row,i)=>{const date=new Date(row[1]+'T00:00:00Z');if(!Number.isFinite(+date)||date.toISOString().slice(0,10)!==row[1])mark(i,1)});note=${q(t('Februari 2026 hanya 28 hari.', 'February 2026 has only 28 days.'))}`,
    ],
  ]
  const [action, second, run] = samples[n]
  const data =
    n === 4
      ? [
          [id, 'UTC'],
          ['A', '08:55'],
          ['B', '07:30'],
        ]
      : n === 9
        ? [
            [id, t('Tanggal', 'Date')],
            ['A', '2026-01-31'],
            ['B', '2026-02-31'],
          ]
        : [source[0], source[1], second]
  return sheet(action, run, {
    source: data,
    hint:
      n === 7
        ? t('Titik menandai spasi di kedua sisi.', 'Dots mark spaces on both sides.')
        : n === 4
          ? t('Patokan 09.00 UTC', 'Reference 09:00 UTC')
          : '',
    spaces: n === 7,
  })
}

export function tableEdit(r) {
  const { name, t } = r
  const { action, source, run, hint = '', style = '', drag, edit, merge, spaces, formula } = operation(r)
  const [columns, ...data] = source
  const html =
    '<div class="legend">' +
    esc(name) +
    '</div><div class="surface"><table aria-label="' +
    esc(name) +
    '"><thead><tr>' +
    columns.map((h) => '<th scope="col">' + esc(h) + '</th>').join('') +
    '</tr></thead><tbody></tbody></table><output></output></div>'
  const css = `table{width:100%;table-layout:fixed;border-spacing:0;font-variant-numeric:tabular-nums}
 th,td{padding:.65rem .4rem;text-align:left}
 th:last-child,td:last-child{text-align:right}
 th{font-weight:700}
 td.changed{background:var(--accent);color:white;font-weight:750}
 .changed:first-child,.changed+td:not(.changed){border-left:2px solid var(--ink)}
 .pinned tr:first-child{position:sticky;top:0}
 .removed .changed{text-decoration:line-through 2px}
 .tall td{padding-block:1.6rem}
 output:not(:empty){display:block;font-size:.93rem;line-height:1.4;padding-top:.72rem}
 @media(max-width:28rem),(max-height:360px){.subject{gap:.65rem}.surface{padding:.8rem}table{font-size:.89rem}th,td{padding:.48rem .25rem}.tall td{padding-block:1.4rem}output:not(:empty){font-size:.84rem;padding-top:.55rem}}`
  const interaction = toggle(r, html, css + style, action, t('Pulihkan', 'Restore'), 'render(active)')
  const cell = `
  if(marked.has(i+":"+j)||marked.has(i+":*"))cell.classList.add('changed')
  cell.textContent=${spaces ? `active?String(v):String(v).replaceAll(" ","·")` : 'v??"∅"'}
  ${
    edit
      ? `if(i===0&&j===2){
   const input=document.createElement('input')
   input.setAttribute('aria-label',${q(t('Nilai A', 'Value A'))})
   input.value=String(v)
   input.maxLength=4
   input.autocomplete='off'
   input.disabled=active
   input.addEventListener('input',()=>{data[i][j]=input.value})
   cell.replaceChildren(input)
  }`
      : ''
  }
  ${merge ? `if(active&&j===1&&i===0)cell.rowSpan=2` : ''}
  ${
    drag
      ? `if(!active&&j===2){
   if(i===0){
    cell.draggable=true
    cell.addEventListener('dragstart',event=>event.dataTransfer.setData("text/plain","C1"))
   }else{
    cell.addEventListener("dragover",event=>event.preventDefault())
    cell.addEventListener("drop",event=>{event.preventDefault();if(event.dataTransfer.getData("text/plain")==="C1")button.click()})
   }
  }`
      : ''
  }
  ${formula ? `if(i===1&&j===2){cell.tabIndex=0;cell.addEventListener("focus",()=>cell.textContent="= C1 / 2");cell.addEventListener("blur",()=>cell.textContent=v)}` : ''}`
  interaction.js += `
const table=document.querySelector("table")
const data=${q(data)}
function render(active){
 table.className=""
 let headers=${q(columns)}
 let rows=data.map(row=>[...row])
 let note=${q(hint)}
 const marked=new Set()
 function mark(i,j="*"){marked.add(i+":"+j)}
 if(active){${run}}
 const head=table.tHead.rows[0]
 head.replaceChildren()
 for(const label of headers){
  const th=document.createElement("th")
  th.scope="col"
  th.textContent=label
  head.append(th)
 }
 const body=table.tBodies[0]
 body.replaceChildren()
 rows.forEach((row,i)=>{
  const tr=body.insertRow()
  row.forEach((v,j)=>{
   ${merge ? 'if(active&&i===1&&j===1)return' : ''}
   const cell=tr.insertCell()
   ${cell}
  })
 })
 document.querySelector("output").textContent=note
}
render(false)`
  if (edit)
    interaction.css +=
      'td input{display:block;width:100%;min-height:44px;border:1px solid var(--field-line);border-radius:var(--field);padding-inline:.32rem;text-align:right;color:var(--ink);background:var(--paper)}td input:disabled{opacity:1}'
  if (drag) {
    interaction.css +=
      '[draggable=true]{cursor:grab;background:var(--canvas);outline:2px solid var(--accent);outline-offset:-2px;position:relative}[draggable=true]:after{position:absolute;right:0;bottom:0;content:"";width:7px;height:7px;background:var(--accent)}'
    interaction.task = t(
      'Tarik nilai 64 ke sel di bawahnya atau tekan Isi ke bawah.',
      'Drag 64 into the next cell or choose Fill down.',
    )
  }
  return interaction
}
