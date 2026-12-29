import { automatic } from './kit.mjs'

export function fieldMotion(r, heading) {
  const { n, t } = r
  const shell = `
section{display:grid;place-items:center;min-height:206px;overflow:hidden;padding:18px}
.form{position:relative;width:min(100%,17rem);font-weight:650}
.form i{display:block;font-style:normal}
@media(max-height:380px){section{min-height:158px}.subject{margin-block:.55rem;gap:.65rem}}
`
  const field =
    '.form{border:2px solid var(--field-line);border-radius:var(--field);padding:1rem;background:white}'
  const option =
    '.form{display:flex;align-items:center;gap:1rem;width:max-content;max-width:100%}.form i{width:36px;height:36px;position:relative;flex:none}'
  const [content, style, action, why] = [
    [
      '<i></i>' + t('Satu pilihan', 'Single choice'),
      option +
        '.form i{border:3px solid var(--accent);border-radius:50%}.form i:before,.form i:after{content:"";position:absolute;border-radius:50%}.form i:before{inset:5px;background:var(--accent);transform:scale(var(--progress))}.form i:after{inset:0;border:3px solid var(--accent);transform:scale(calc(1 + var(--p)*1.5));opacity:calc(1 - var(--p))}',
      'form.style.setProperty("--progress",Math.min(1,p*2.8))',
      t(
        'Lingkaran di tengah menetap setelah riak menghilang.',
        'The selected dot stays visible after the ripple fades.',
      ),
    ],
    [
      '<i><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M8 21L16 29L32 11" pathLength="1"/></svg></i>' +
        t('Selesai', 'Done'),
      option +
        '.form i{background:var(--accent);border-radius:9px}.form svg{display:block;width:100%;stroke:white;fill:none;stroke-width:4;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1}',
      'form.querySelector("path").style.strokeDashoffset=Math.max(0,1-1.7*p)',
      t(
        'Centang digambar dari kiri ke kanan dan tetap ada di akhir.',
        'The tick draws left to right and persists after the animation.',
      ),
    ],
    [
      'atlas@example.org<svg preserveAspectRatio="none" viewBox="0 0 300 60" aria-hidden="true"><rect x="3" y="3" rx="11" width="294" height="54" pathLength="1"/></svg>',
      field +
        '.form{border-color:transparent}.form svg{position:absolute;inset:-2px;width:calc(100% + 4px);height:calc(100% + 4px);fill:none;stroke:var(--accent);stroke-dasharray:1;stroke-width:4}',
      'form.querySelector("rect").style.strokeDashoffset=1-p',
      t(
        'Sorotan mengikuti bingkai tanpa mengubah ukuran isian.',
        'The highlight follows the field border without resizing the input.',
      ),
    ],
    [
      '<i>Email</i><span>atlas@example.org</span>',
      field +
        '.form i{position:absolute;left:.75rem;top:0;padding:0 .4rem;line-height:1.3;transform-origin:left center;color:var(--ink);background:linear-gradient(var(--canvas) 50%,white 50%) center/var(--opening) 100% no-repeat}.form span{opacity:var(--typing)}',
      'const lift=Math.min(1,p*1.9);form.querySelector("i").style.transform="translateY("+(17-27*lift)+"px) scale("+(1-.12*lift)+")";form.style.setProperty("--opening",Math.min(100,Math.max(0,420*p-110))+"%");form.style.setProperty("--typing",String(Math.min(1,Math.max(0,3*p-1.6))))',
      t(
        'Nama isian naik ke celah pada bingkai dan tetap terbaca setelah alamat muncul.',
        'The field label moves into a gap in the border and remains visible after the address appears.',
      ),
    ],
    null, // Progressive password reveal has a separate masked character animation.
    [
      '<b>atlas@</b><i>' +
        t('Domain belum lengkap', 'Complete the domain') +
        '</i><span>' +
        t('Langkah berikutnya', 'Next step') +
        '</span>',
      '.form{display:grid}.form b{display:block;padding:.7rem .9rem;background:white;border:2px solid var(--error);border-radius:12px}.form i{line-height:2rem;color:var(--red);height:var(--height);overflow:hidden}.form span{margin-top:.7rem;text-align:right}',
      'form.querySelector("i").style.visibility=p<.4?"visible":"hidden";form.querySelector("b").textContent=p<.4?"atlas@":"atlas@example.org";form.style.setProperty("--height",2*Math.min(1,Math.max(0,2-2.5*p))+"rem");form.style.setProperty("--error",p<.4?"var(--red)":"var(--success)")',
      t(
        'Sesudah alamat diperbaiki, ruang untuk peringatan menyusut sebelum langkah berikutnya naik.',
        'After the address is corrected, the warning space collapses and the next step moves up.',
      ),
    ],
    [
      t('Karakter', 'Characters') + '<i><b>09</b><b>10</b></i>',
      field +
        '.form{display:flex;justify-content:space-between;align-items:center}.form i{height:2rem;overflow:hidden}.form b{display:block;line-height:2rem;font-size:1.55rem;font-variant-numeric:tabular-nums;color:var(--accent);transform:translateY(calc(var(--progress)*-100%))}',
      'form.style.setProperty("--progress",Math.min(1,Math.max(0,2*p-.4)))',
      t(
        'Nilai baru menggantikan nilai lama tanpa menggeser label di sampingnya.',
        'The new count replaces the old one without shifting its label.',
      ),
    ],
    [
      '<i><b>0%</b></i>',
      '.form{width:80%;height:8px;border-radius:6px;background:linear-gradient(90deg,var(--accent) var(--point),var(--line) var(--point))}.form i{position:absolute;left:var(--point);transform:translateX(-50%);width:22px;height:22px;top:-7px;background:var(--accent);border:2px solid white;border-radius:50%}.form b{position:absolute;left:50%;bottom:30px;transform:translateX(-50%);width:max-content;min-width:4.2rem;white-space:nowrap;text-align:center;font-variant-numeric:tabular-nums;background:var(--paper);border:1px solid var(--contour-edge);color:var(--accent-hover);border-radius:99px;padding:.35rem .55rem;font-size:.9rem}',
      'const v=Math.round(p*100)+"%";form.style.setProperty("--point",v);form.querySelector("b").textContent=v',
      t(
        'Angka mengikuti posisi penggeser dan tetap di atas jari.',
        'The readout tracks the slider and stays above the fingertip.',
      ),
    ],
    [
      '<svg aria-hidden="true" viewBox="0 0 72 72"><circle cx="36" cy="36" r="31"/><path d="M19 36l12 12 24-26"/></svg>' +
        t('Tersimpan', 'Saved'),
      '.form{text-align:center}.form svg{display:block;margin:0 auto 9px;width:72px;stroke:var(--success);stroke-width:5;fill:none;stroke-linecap:round;stroke-linejoin:round}',
      'const q=Math.min(1,p*1.7);form.querySelector("svg").style.transform="rotate("+((1-q)*22)+"deg) scale("+(1+.55*(1-q)**3-.11*Math.sin(Math.PI*q))+")"',
      t(
        'Centang dan teks konfirmasi tetap terlihat setelah cap mendarat.',
        'The tick and confirmation remain visible after the seal lands.',
      ),
    ],
    [
      '<i>1</i><i>2</i><i>3</i>',
      '.form{display:flex;align-items:center;justify-content:space-between;isolation:isolate}.form:before{position:absolute;z-index:-1;content:"";inset:calc(50% - 3px) 1rem;height:6px;background:linear-gradient(90deg,var(--accent) var(--progress),var(--line) var(--progress))}.form i{display:grid;place-items:center;border-radius:50%;border:2px solid var(--accent);background:white;width:42px;height:42px}.form .done{background:var(--accent);color:white}',
      'form.style.setProperty("--progress",100*p+"%");Array.from(form.children).forEach((node,i)=>node.classList.toggle("done",i<=p*2))',
      t(
        'Garis mencapai penanda tahap sebelum lingkaran tahap itu terisi.',
        'The connector reaches each step before its circle fills.',
      ),
    ],
  ][n]
  return {
    ...automatic(
      r,
      heading + '<section><div class="form">' + content + '</div></section>',
      shell + style,
      `const form=document.querySelector('.form')
function paint(p){form.style.setProperty('--p',p);${action}}`,
      [],
      n === 5 ? 0.26 : 0.42,
    ),
    why,
    simulation: true,
  }
}
