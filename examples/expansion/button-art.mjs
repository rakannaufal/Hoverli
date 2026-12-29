import { automatic, esc, repeat } from './kit.mjs'

const shell = `
section{display:grid;place-items:center;min-height:210px;overflow:hidden;isolation:isolate}
strong{display:inline-flex;justify-content:center;align-items:center;position:relative;white-space:nowrap;font-size:1.4rem;line-height:1.15;font-weight:750;letter-spacing:-.035em}
strong i,strong em{font-style:normal}
strong svg{position:absolute;overflow:visible;fill:none;stroke:var(--accent);stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
@media(max-height:380px){.subject{margin-block:.5rem;gap:.55rem}section{min-height:175px}}
`
const pill =
  'strong{width:172px;height:66px;background:var(--paper);border:2px solid var(--accent);border-radius:34px;color:var(--ink)}'
const accent = 'strong{background:var(--accent);color:white}'
const layer =
  'strong i,strong em{position:absolute;inset:0;display:grid;place-items:center;border-radius:inherit}'
const shape = (path, box = '0 0 172 66') =>
  '<svg viewBox="' + box + '" aria-hidden="true">' + path + '</svg>'

function scene(r, head, content, css, action, why) {
  return {
    ...automatic(
      r,
      head + '<section><strong>' + content + '</strong></section>',
      shell + css,
      `const label=document.querySelector("strong")
const find=selector=>label.querySelector(selector)
function paint(p){
 const a=p*Math.PI*2
 const s=Math.sin(a/2)
 ${action}
}`,
    ),
    why,
  }
}

export function buttonShape(r, head) {
  const { n, t } = r
  const text = t('Jelajahi', 'Explore')
  const letters = repeat(text.length, (i) => '<span>' + esc(text[i]) + '</span>')
  const [body, style, action, why] = [
    [
      letters,
      accent +
        'strong{border-radius:18px;border:none;clip-path:polygon(0 0,calc(100% - var(--fold)) 0,100% var(--fold),100% 100%,0 100%)}strong:after{content:"";position:absolute;top:0;right:0;width:var(--fold);height:var(--fold);background:var(--line);border-radius:0 0 0 6px}',
      'label.style.setProperty("--fold",2+26*s+"px")',
      t(
        'Potongan sudut dan lipatannya bergerak sejauh nilai yang sama.',
        'The cut corner and the folded surface move by the same amount.',
      ),
    ],
    [
      text,
      accent +
        'strong{border-radius:18px;mask:radial-gradient(circle at left,transparent var(--cut),black calc(var(--cut) + 1px)) left/51% 100% no-repeat,radial-gradient(circle at right,transparent var(--cut),black calc(var(--cut) + 1px)) right/51% 100% no-repeat}',
      'label.style.setProperty("--cut",3+18*s+"px")',
      t(
        'Dua takik membuka pada ketinggian yang sama di kedua sisi.',
        'Two notches open at equal heights on opposite sides.',
      ),
    ],
    [
      text +
        shape(
          '<path d="M1 34A32 32 0 0 1 33 1H139A32 32 0 0 1 171 33"/><path d="M1 33A32 32 0 0 0 33 65H139A32 32 0 0 0 171 33"/>',
        ),
      'strong{background:transparent;border:none}strong svg{inset:0;width:100%}',
      'label.querySelectorAll("path").forEach((line,i)=>line.setAttribute("transform","translate(0 "+(i?10:-10)*s+")"))',
      t(
        'Kedua belahan garis bergerak menjauhi label yang tetap di tempat.',
        'The upper and lower outlines move apart around a stationary label.',
      ),
    ],
    [
      text + shape(repeat(4, () => '<path d="M0 18V0H18"/>')),
      'strong{border:none;border-radius:12px}strong svg{inset:0;width:100%}',
      `const gap=16-21*s
       label.querySelectorAll("path").forEach((line,i)=>{
        const right=i%2, bottom=i>=2
        line.setAttribute("transform","translate("+(right?172+gap:-gap)+" "+(bottom?66+gap:-gap)+") scale("+(right?-1:1)+" "+(bottom?-1:1)+")")
       })`,
      t(
        'Empat penanda membingkai area yang dipilih.',
        'Four moving corner marks frame the selected area.',
      ),
    ],
    [
      '<em>' + t('Buka', 'Open') + '</em><i aria-hidden="true"></i>',
      layer +
        'strong{border:none;overflow:hidden;background:var(--line)}strong i{background:var(--accent)}strong i:after{content:"";position:absolute;right:21px;width:6px;height:21px;border-inline:2px solid white}strong em{padding-left:50%;font-size:1.18rem}',
      'find("i").style.transform="translateX("+(-50*s)+"%) rotate("+(-9*s)+"deg)"',
      t(
        'Lapisan depan bergeser dan berputar untuk menampilkan aksi kedua.',
        'The foreground peels away to reveal a secondary action.',
      ),
    ],
    [
      text,
      accent,
      'label.style.transform="scale("+(1-.32*s)+","+(1+.18*s)+")"',
      t(
        'Lebar menyusut ketika tinggi bertambah, dengan pusat tetap.',
        'As the width shrinks, the height grows around a fixed centre.',
      ),
    ],
    [
      text,
      '',
      'const tension=.30*Math.sin(3*a)*(1-p);label.style.transform="scale("+(1+tension)+","+(1-tension)+")"',
      t(
        'Amplitudo pantulan berkurang sampai bentuknya kembali stabil.',
        'Each wobble is smaller until the original shape is restored.',
      ),
    ],
    [
      text + '<i aria-hidden="true">' + text + '</i>',
      layer + 'strong i{background:var(--accent);color:white;transform:scale(1.03)}',
      'find("i").style.clipPath="circle("+(8+83*s)+"px at 50% 50%)"',
      t(
        'Masker berbentuk lingkaran membuka versi dengan warna terbalik.',
        'A circular mask reveals an inverted copy of the label.',
      ),
    ],
    [
      text,
      'strong{border-radius:14px;overflow:hidden}strong:after{content:"";position:absolute;top:0;bottom:0;right:0;width:var(--curl);background:var(--line);border-left:3px solid var(--accent);border-radius:100% 0 0 100%;transform:skewY(-22deg);transform-origin:right bottom}',
      'label.style.setProperty("--curl",26*s+"px");label.style.transform="rotate("+(-4*s)+"deg)"',
      t(
        'Tepi melengkung mengikuti gerakan bidang utama.',
        'The curled edge follows the tilt of the surface.',
      ),
    ],
    [
      text + '<i aria-hidden="true">' + text + '</i>',
      layer + 'strong{overflow:hidden}strong i{background:var(--accent);color:white}',
      `const points=Array.from({length:27},(_,i)=>(100*i/26)+"% "+(106-111*s+6*Math.sin(a+i*.47))+"%")
       find("i").style.clipPath="polygon("+points.join(",")+",100% 100%,0 100%)"`,
      t(
        'Batas cairan mengatur warna latar dan warna teks secara bersamaan.',
        'The rising wave switches the label and its background together.',
      ),
    ],
  ][n]
  return scene(r, head, body, pill + style, action, why)
}

export function buttonText(r, head) {
  const { t, n } = r
  const text = t('Simpan', 'Save')
  const next = t('Tersimpan', 'Saved')
  const pair = '<i>' + text + '</i><em>' + next + '</em>'
  const [body, style, action, why] = [
    [
      pair,
      layer +
        'strong{perspective:220px}strong i,strong em{backface-visibility:hidden}strong em{color:white;background:var(--accent)}',
      'find("i").style.transform="rotateX("+180*s+"deg)";find("em").style.transform="rotateX("+180*(s-1)+"deg)"',
      t(
        'Dua sisi saling menggantikan tanpa menampilkan teks terbalik.',
        'The two faces swap without showing backwards lettering.',
      ),
    ],
    [
      '<i>A</i><em>B</em>',
      'strong{gap:24px}strong em{color:var(--accent)}',
      `const dx=(find("em").offsetLeft-find("i").offsetLeft)*s,dy=14*Math.sin(Math.PI*s)
       find("i").style.transform="translate("+dx+"px,"+dy+"px)"
       find("em").style.transform="translate("+(-dx)+"px,"+(-dy)+"px)"`,
      t(
        'Kedua huruf bertukar posisi melalui dua lintasan yang berbeda.',
        'Two letters swap places on separate arcs.',
      ),
    ],
    [
      '<i>' + text + '</i><em aria-hidden="true">' + text + '</em>',
      layer +
        'strong i{clip-path:inset(0 0 50%)}strong em{clip-path:inset(50% 0 0);color:var(--accent)}',
      'find("i").style.transform="translate("+(-3*s)+"px,"+(-1*s)+"px)";find("em").style.transform="translate("+3*s+"px,"+s+"px)"',
      t(
        'Dua potongan label bergeser berlawanan arah.',
        'Two clipped halves slide in opposite directions.',
      ),
    ],
    [
      pair,
      layer + 'strong{overflow:hidden}strong em{background:var(--accent);color:white;border-radius:0}',
      'find("em").style.clipPath="inset(0 "+50*(1-s)+"%)"',
      t(
        'Teks pengganti terbuka dari bagian tengah ke dua sisi.',
        'The replacement opens from the centre to both edges.',
      ),
    ],
    [
      t('Putar', 'Play') + '<i>' + 'Audio' + '</i>',
      accent +
        'strong i{position:absolute;font-size:.95rem;letter-spacing:0;color:var(--accent);background:var(--paper);padding:4px 10px;border:1px solid;border-radius:28px}',
      'find("i").style.transform="translate("+Math.cos(a)*78+"px,"+Math.sin(a)*58+"px)"',
      t(
        'Label kecil mengikuti elips dan tetap tegak.',
        'A small label travels around the ellipse without tilting.',
      ),
    ],
    [
      '<i></i><em></em>',
      'strong em{display:block;width:22px;height:28px;position:absolute;top:80%;background:var(--ink);clip-path:polygon(0 0,100% 62%,63% 65%,84% 93%,64% 100%,43% 71%,16% 94%)}',
      'const steps=' +
        JSON.stringify(t(['Buka', 'Pilih', 'Simpan'], ['Open', 'Choose', 'Save'])) +
        ';find("i").textContent=steps[Math.min(2,Math.floor(3*p))];find("em").style.left=(6+79*p)+"%"',
      t(
        'Posisi kursor simulasi menentukan kata yang tampil.',
        'The simulated pointer position selects the current word.',
      ),
    ],
    [
      text,
      'strong{background:var(--line);border-color:var(--accent);isolation:isolate}strong:before{content:"";position:absolute;inset:var(--depth);border-radius:inherit;background:var(--paper);z-index:-1}',
      'label.style.setProperty("--depth",9*s+"px");label.style.transform="scale("+(1-.13*s)+")"',
      t(
        'Jarak dari teks ke bingkai berkurang saat ditekan.',
        'The inset surface contracts as the button is pressed.',
      ),
    ],
    [
      pair,
      layer + 'strong{overflow:hidden}strong em{background:var(--accent);color:white}',
      'find("i").style.transform="translateY("+(-102*s)+"%)";find("em").style.transform="translateY("+102*(1-s)+"%)"',
      t(
        'Label baru memasuki bingkai saat label lama keluar dari sisi seberangnya.',
        'A new label enters the frame as the old one leaves the opposite edge.',
      ),
    ],
  ][n]
  return scene(r, head, body, pill + style, action, why)
}

export function linkArt(r, head) {
  const { n, t } = r
  const text = t('Baca catatan', 'Read notes')
  const line =
    'strong:after{position:absolute;content:"";background:var(--accent);border-radius:5px;inset:auto 0 -8px;height:4px}'
  const [extra, style, action, why] = [
    [
      shape('<path/>', '0 0 150 16'),
      'strong svg{width:100%;height:16px;top:100%}',
      `const points=Array.from({length:51},(_,i)=>[i*3,9+4*s*Math.sin(.55*i-a)])
       find("path").setAttribute("d","M"+points.join("L"))`,
      t(
        'Gelombang menyusuri garis tanpa menggeser teks.',
        'The wave travels along the line without moving the text.',
      ),
    ],
    [
      '',
      line + 'strong:after{transform:translateY(var(--drop))}',
      'label.style.setProperty("--drop",Math.abs(Math.sin(2.5*a))*24*(1-p)+"px")',
      t(
        'Jarak pantulan mengecil sampai garis kembali ke tempatnya.',
        'The line rebounds over a decreasing distance before settling.',
      ),
    ],
    [
      '',
      line + 'strong:after{clip-path:inset(0 var(--right) 0 var(--left))}',
      'label.style.setProperty("--left",Math.max(0,2*p-1)*100+"%");label.style.setProperty("--right",Math.max(0,1-2*p)*100+"%")',
      t(
        'Awal dan akhir garis bergerak dari kiri ke kanan.',
        'Both ends of the line move from left to right.',
      ),
    ],
    [
      '',
      line + 'strong:after{transform:scaleX(var(--width))}',
      'label.style.setProperty("--width",s)',
      t('Titik tengah diam saat kedua ujungnya melebar.', 'Both ends extend from a fixed centre.'),
    ],
    [
      '',
      line + 'strong:after{inset:auto -7px -6px;background:var(--line);height:var(--height);z-index:-1}',
      'label.style.setProperty("--height",4+s*34+"px")',
      t(
        'Garis berubah menjadi bidang sorotan di belakang teks.',
        'The line becomes a block highlight behind the text.',
      ),
    ],
    [
      '<i>[</i><i>]</i>',
      'strong i{position:absolute;top:-4px;font-size:1.2em;color:var(--accent)}strong i:first-of-type{right:var(--side)}strong i:last-of-type{left:var(--side)}',
      'label.style.setProperty("--side",104+18*(1-s)+"%")',
      t(
        'Sepasang kurung mendekat tanpa memengaruhi lebar teks.',
        'A pair of brackets closes in without reflowing the text.',
      ),
    ],
    [
      shape('<path pathLength="1" d="M4 39 H156 Q164 39 164 31 V5"/>', '0 0 168 44'),
      'strong svg{inset:-6px -12px;width:calc(100% + 24px);height:44px}strong path{stroke-dasharray:1}',
      'find("path").style.strokeDashoffset=1-p',
      t(
        'Garis yang sama berbelok ke atas di ujung kanan.',
        'One stroke turns upward at the right edge.',
      ),
    ],
    [
      '<i>1</i>',
      line +
        'strong i{position:absolute;left:103%;top:-.55em;font:750 .68em/1 var(--display);color:var(--accent-hover);display:grid;place-items:center;width:1.65em;height:1.65em;border-radius:50%;background:var(--second);border:1px solid var(--contour-edge)}',
      'find("i").style.transform="translateY("+(14-14*p)+"px) scale("+Math.sqrt(p)+")"',
      t(
        'Nomor catatan muncul tanpa menggeser kalimat.',
        'The note number appears without shifting the sentence.',
      ),
    ],
    [
      repeat(15, () => '<i></i>'),
      'strong i{position:absolute;bottom:-10px;width:5px;height:5px;background:var(--accent);border-radius:50%}',
      'label.querySelectorAll("i").forEach((el,i)=>{el.style.left=(i*7)+"%";el.style.transform="translateY("+(5*Math.sin(2*a-.68*i))+"px)"})',
      t(
        'Jeda kecil antartitik membentuk gelombang.',
        'A small delay between dots creates a travelling wave.',
      ),
    ],
    [
      '<i aria-hidden="true">' + text + '</i>',
      line + 'strong i{position:absolute;inset:0;color:var(--accent);z-index:-1}',
      'label.style.transform="translateX("+(22*Math.sin(a))+"px)";find("i").style.transform="translate("+(-22*s)+"px,44px)";find("i").style.clipPath="inset(0 "+(100-100*s)+"% 0 0)"',
      t(
        'Salinan dekoratif mengikuti teks dengan jeda singkat.',
        'A decorative copy trails behind the original label.',
      ),
    ],
  ][n]
  return scene(r, head, text + extra, style, action, why)
}
