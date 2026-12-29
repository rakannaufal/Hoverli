import { colourStudy } from './colours.mjs'
import { canvas, drawing, repeat, still } from './kit.mjs'

const textures = [
  [
    'repeating-linear-gradient(90deg,#10121470 0 20px,transparent 20px 40px),repeating-linear-gradient(#10121470 0 20px,white 20px 40px)',
    'repeating-linear-gradient(90deg,#10121466 0 22px,transparent 22px 48px,white 48px 51px,transparent 51px 56px),repeating-linear-gradient(var(--ink) 0 20px,var(--line) 20px 48px,white 48px 50px,var(--ink) 50px 56px)',
    'conic-gradient(from 45deg,var(--ink) 25%,white 0 50%,var(--ink) 0 75%,white 0) 0 0/34px 34px',
    'repeating-conic-gradient(from 45deg,var(--ink) 0 25%,var(--line) 0 50%) 0 0/25px 48px',
    'conic-gradient(from 135deg at 50% 25%,var(--line) 90deg,var(--ink) 0 180deg,var(--line) 0 270deg,var(--ink) 0) 0 0/60px 40px',
    'repeating-linear-gradient(60deg,transparent 0 34px,#fff 34px 35px),repeating-conic-gradient(from 30deg,var(--ink) 0 120deg,var(--line) 0 180deg) 0 0/48px 84px',
    'conic-gradient(from 45deg,var(--ink) 25%,var(--canvas) 0 50%,var(--ink) 0 75%,var(--canvas) 0) 0 0/44px 88px',
    'radial-gradient(var(--ink) 25%,transparent 26%) 0 0/36px 36px var(--line)',
    'conic-gradient(#101214 25%,var(--canvas) 0 50%,#101214 0 75%,var(--canvas) 0) 0 0/64px 64px',
    'linear-gradient(90deg,var(--ink) 2px,transparent 2px) 0 0/55px 55px,linear-gradient(var(--ink) 2px,var(--line) 2px) 0 0/55px 55px',
  ],
  [
    'M-22 0Q0 38 22 0T-22 0',
    'M0 0Q23 -24 22 0Q12 25 0 0',
    'M0 -21Q24 2 0 21Q-24 2 0 -21Z',
    'M-18 -22C32 -12 12 24 0 15Q-24 1 0 -3T-18 -22',
    null, // Illustrated countryside, below.
    'M-9 -9A9 9 0 1 1 9 -9A9 9 0 1 1 9 9A9 9 0 1 1 -9 9A9 9 0 1 1 -9 -9',
    'M-24 -14H16V10H-8V-3H4M-24 -3H-17V19H24',
    'M-24 0A24 24 0 0 0 0 -24M24 0A24 24 0 0 0 0 24',
    null, // The aperiodic pattern needs a subdivision, not a repeated cell.
    'M0 -24L21 -12V12L0 24L-21 12V-12Z',
  ],
]
// Use the physical shapes of the plates and the paper as the subject. The
// explanations stay in normal, high-contrast type outside the print samples.
function printDetail(r) {
  const { n, name, t } = r
  const trapping = n === 2
  const description = trapping
    ? t(
        'Dua bidang tinta. Di kiri, kertas terlihat di celah. Di kanan, sedikit tumpang tindih menutup celah.',
        'Two ink plates. Paper shows through on the left. On the right the inks overlap to close the gap.',
      )
    : t(
        'Tiga lengkung timbul pada kertas. Cahaya di kiri atas dan bayangan di kanan bawah memperlihatkan relief.',
        'Three raised arches in paper. Light at the top left and a shadow at the bottom right reveal the relief.',
      )
  const plate = (x, spread) => `<g transform="translate(${x} 113)">
    <path d="M0 -80 A80 80 0 0 0 0 80 Z" fill="var(--accent)"/>
    <path d="M0 -80 A80 80 0 0 1 0 80 Z" transform="translate(9 0)" fill="var(--ink)"/>
    ${spread ? '<path d="M-1 -80H9V80H-1Z" fill="var(--accent)"/><path d="M9 -80H15V80H9Z" fill="var(--accent)" style="mix-blend-mode:multiply"/>' : ''}
  </g>`
  const artwork = trapping
    ? plate(116, false) + plate(356, true)
    : `<defs><path id="relief" d="M134 202V144a106 106 0 0 1 212 0v58 M166 202V144a74 74 0 0 1 148 0v58 M198 202V144a42 42 0 0 1 84 0v58"/></defs>
      <g fill="none" stroke-width="17" stroke-linecap="round">
        <use href="#relief" stroke="var(--ink)" x="3" y="4" opacity=".7"/>
        <use href="#relief" stroke="white" x="-3" y="-4"/>
        <use href="#relief" stroke="var(--line)"/>
      </g>`
  const caption = trapping
    ? '<span>' +
      t('Tanpa trapping', 'No trapping') +
      '</span><span>' +
      t('Dengan trapping', 'With trapping') +
      '</span>'
    : '<span>' + t('Kertas timbul tanpa tinta', 'Raised paper without ink') + '</span>'
  return {
    ...still(
      r,
      `<div class="legend">${name}</div><figure class="art"><svg viewBox="0 0 480 236" role="img" aria-label="${description}">${artwork}</svg><figcaption>${caption}</figcaption></figure>`,
      `.art{margin:0;background:var(--line)}
      figcaption{display:flex;padding-bottom:.85rem;color:var(--ink);font-size:.875rem;font-weight:700}
      figcaption span{flex:1;text-align:center}
      @media(forced-colors:active){.art use{stroke:CanvasText}.art path[fill]{fill:CanvasText}}`,
    ),
    task: description,
    result: trapping
      ? t(
          'Celah di sisi kiri tertutup pada cetakan kanan.',
          'The gap on the left disappears in the right print.',
        )
      : t(
          'Garis terang dan bayangan membentuk tiga lengkung timbul.',
          'Highlights and shadows form three raised arches.',
        ),
    why: trapping
      ? t(
          'Saat pelat cetak sedikit bergeser, perluasan warna yang lebih terang di bawah warna gelap mencegah garis putih.',
          'Extending the lighter ink under the darker ink prevents a white seam when print plates shift slightly.',
        )
      : t(
          'Arah cahaya membantu mata mengenali pola timbul tanpa warna tambahan. Gunakan untuk memperagakan tekstur undangan atau sampul.',
          'Lighting reveals a raised pattern without extra ink. Use it to preview invitations or cover textures.',
        ),
    caution: t(
      'Untuk hasil cetak, periksa contoh fisik pada kertas yang dipilih.',
      'For print, check a physical proof on the selected stock.',
    ),
  }
}
function countryside(r) {
  const { t } = r
  const scene = `<path d="M4 84Q42 69 82 79T154 82M8 90Q49 74 91 87T151 87M42 93Q87 94 103 101M81 106H126M41 100H60M100 112H112M30 94H34
    M56 76V57L82 38L105 56V81M49 59L82 32L112 58L106 57L82 38L56 57Z
    M70 77V65Q75 58 79 65V78M88 64H97V56H88ZM93 56V64M88 60H97M92 40V30H98V46
    M27 78Q32 64 27 43M30 66L41 51M27 57L19 50M23 80L31 76L36 80
    M14 53Q2 50 14 42Q5 35 19 31Q15 21 28 25Q31 18 38 26Q50 23 47 38Q56 42 48 51Q39 59 32 50Q20 56 16 49
    M18 41L22 36M21 43L27 36M28 32L33 27M32 39L40 32M37 43L43 37M40 47L46 41
    M124 84V61L119 70L123 52L129 66L124 62M138 85V48L130 59L138 23L146 58L138 48
    M16 68Q7 59 5 65Q12 70 16 68L20 79M53 22Q58 21 61 25Q63 19 69 19
    M66 14Q71 13 74 17Q76 11 82 11M50 83L43 87M43 82L34 87M36 83L28 87M114 89L110 94M122 89L116 96M130 88L123 95"/>`
  const band = repeat(4, (i) => `<g transform="translate(${i * 160} 0)">${scene}</g>`)
  const image = `<svg role="img" aria-label="${t('Rumah di antara pepohonan di tepi sungai', 'Cottages among trees by a river')}" viewBox="0 0 480 256">
    <g fill="none" stroke="var(--accent)" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">
      <g transform="translate(0 4)">${band}</g><g transform="translate(-80 132)">${band}</g>
    </g></svg>`
  return {
    ...still(
      r,
      `<div class="legend">${r.name}</div><div class="art">${image}</div>`,
      '.art{background:#fff;border:1px solid var(--line)}',
    ),
    task: t(
      'Cari rumah yang sama pada dua baris yang bergeser setengah motif.',
      'Find the same cottage in two rows offset by half a scene.',
    ),
    why: t(
      'Goresan satu tinta merangkai rumah, pohon dan tepi sungai menjadi corak kain.',
      'One ink ties the cottage, trees and riverbank into a fabric print.',
    ),
  }
}

// Robinson triangle deflation. Mirrored pairs share their short or long
// base, which is omitted from the outline to display the two rhombs.
function penrose(r) {
  const { t } = r
  const fraction = (Math.sqrt(5) - 1) / 2
  const split = (a, b) => a.map((v, i) => v + (b[i] - v) * fraction)
  const ray = (i) => [240 + 306 * Math.cos((i * Math.PI) / 5), 128 + 306 * Math.sin((i * Math.PI) / 5)]
  let triangles = Array.from({ length: 10 }, (_, i) => {
    const b = ray(i - 0.5)
    const c = ray(i + 0.5)
    return [0, [240, 128], i % 2 ? b : c, i % 2 ? c : b]
  })
  for (let depth = 0; depth < 4; depth++) {
    triangles = triangles.flatMap(([wide, a, b, c]) => {
      if (!wide) {
        const p = split(a, b)
        return [
          [0, c, p, b],
          [1, p, c, a],
        ]
      }
      const q = split(b, a)
      const s = split(b, c)
      return [
        [1, s, c, a],
        [1, q, s, b],
        [0, s, q, a],
      ]
    })
  }
  const paths = ['', '']
  const point = (p) => p.map((v) => +v.toFixed(2)).join(',')
  for (const [wide, a, b, c] of triangles) {
    const vertices = [a, b, c]
    if (
      vertices.every(([x]) => x < -1) ||
      vertices.every(([x]) => x > 481) ||
      vertices.every(([, y]) => y < -1) ||
      vertices.every(([, y]) => y > 257)
    )
      continue
    paths[wide] += `M${point(b)}L${point(a)}L${point(c)}`
  }
  const scene = `<svg role="img" aria-label="${t('Belah ketupat tipis dan lebar membentuk bintang', 'Thin and thick rhombs forming stars')}" viewBox="0 0 480 256">
     <g stroke="var(--accent)" stroke-width="2" stroke-linejoin="round">
       <path fill="var(--signal)" d="${paths[0]}"/><path fill="var(--second)" d="${paths[1]}"/>
     </g></svg>`
  return {
    ...still(
      r,
      `<div class="legend">${r.name}</div><div class="art">${scene}</div>`,
      '.art{background:var(--canvas)}',
    ),
    task: t(
      'Mulai dari bintang tengah, lalu ikuti perubahan arah ubin di sekelilingnya.',
      'Start at the central star and follow the changing orientations around it.',
    ),
    why: t(
      'Dua jenis belah ketupat berulang tanpa satu satuan pola yang bisa digeser ke seluruh bidang.',
      'Two rhomb shapes recur without a repeating translation across the plane.',
    ),
    caution: t(
      'Jangan mengulang potongan ini sebagai gambar latar sebab tepi luarnya tidak bersambung.',
      'Avoid repeating this patch as a background because opposite edges do not match.',
    ),
  }
}
export function surfaces(r) {
  const { g, n, name } = r
  const frame = (html, css) =>
    still(
      r,
      '<div class="legend">' + name + '</div><div class="art">' + html + '</div>',
      '.art{aspect-ratio:15/8;display:grid;place-items:center}' + css,
    )
  if (g === 0) return frame('', '.art{background:' + textures[0][n] + '}')
  if (g === 1) {
    if (n === 4) return countryside(r)
    if (n === 8) return penrose(r)
    const path = textures[1][n]
    const lines =
      n === 0
        ? repeat(
            72,
            (i) => `<ellipse cx="240" cy="128" rx="110" ry="47" transform="rotate(${i * 5} 240 128)"/>`,
          )
        : repeat(
            77,
            (i) =>
              `<g transform="translate(${(i % 11) * 48} ${Math.floor(i / 11) * 48}) rotate(${n === 7 ? i * 90 : 0})">${repeat(n === 1 ? 8 : n === 2 ? 3 : 1, (j) => `<path transform="rotate(${j * 45})" d="${path}"/>`)}</g>`,
          )
    return frame(
      drawing('<g stroke="var(--accent)" fill="none" stroke-width="1.5">' + lines + '</g>'),
      '.art{background:var(--canvas)}',
    )
  }
  if (g === 2)
    return canvas(
      r,
      [
        `for(let i=0;i<420;i++)polygon(240+240*sin(i*23),128+128*cos(i*31),2+7*abs(sin(i)),i%4+3,i,[blue,light,dim][i%3])`,
        `for(let i=0;i<134;i++){ctx.beginPath();ctx.moveTo(0,i*2);ctx.bezierCurveTo(240,92*sin(i*.14),220,380-i,480,i*2);ctx.strokeStyle=i%4?blue:dim;ctx.stroke()}`,
        `for(let i=0;i<90;i++){ctx.strokeStyle=i%3?'#bc764c':'#dda674';ctx.beginPath();ctx.ellipse(155,100,12+i*7,3+i*2,.2,0,tau);ctx.stroke()}`,
        `box(0,0,480,256,'#0b1421')
        for(let j=-1;j<17;j++)for(let i=-1;i<31;i++){
          const k=(i-j+36)%4
          if(k>1)continue
          ctx.save()
          ctx.translate(i*16+8,j*16+8)
          if(k===1)ctx.rotate(-Math.PI/2)
          const shine=ctx.createLinearGradient(0,-9,0,23)
          shine.addColorStop(0,'#0b1421');shine.addColorStop(.43,k?'#65798b':'#303e50');shine.addColorStop(1,'#0b1421')
          box(-7,-8,14,32,shine)
          for(let k=-6;k<=6;k+=3)box(k,-8,1,31,'#0b14216b')
          ctx.restore()
        }`,
        `box(0,0,480,256,'#294d7d')
        for(let y=0;y<256;y+=4)for(let x=-8;x<480;x+=12){
          const u=x+y%12
          box(u,y,8,3,'#568ab5');box(u+9,y,2,3,'#b4c6da')
        }
        ctx.translate(324,0);ctx.rotate(.26)
        box(0,-80,50,410,'#1e3f6c');box(3,-80,2,410,'#5888ac')
        for(let i=-5;i<23;i++)for(const x of [12,38])line(x,i*16,x,i*16+8,3,'#ffca72')`,
        `box(0,0,480,256,'#bb8f65');for(let i=0;i<2200;i++)polygon(240+245*sin(i*7),128+134*cos(i*13),2+i%4,5,i,i%2?'#98694c':'#d0a678')`,
        `for(let i=0;i<600;i++){let x=240+244*cos(i*13),y=128+134*sin(i);dot(x,y,12,dim);dot(x+2,y+2,10,blue)}`,
        `for(let i=120;i>0;i--){ctx.globalAlpha=.05;dot(240,128,i,'#dff8ff');dot(220,88,i/4,'white')}`,
        `for(let i=0;i<75;i++){const x=240+240*sin(i),y=128+128*cos(i*13);line(x,y,x+40,y+10,1);line(x+40,y+10,x+75,y-17,1)}`,
      ][n],
      { intro: '<strong>' + name + '</strong>' },
    )
  if (g === 3) {
    if (n === 2 || n === 3) return printDetail(r)
    const css = {
      0: 'color:#101214;text-shadow:20px 10px #10121466;mix-blend-mode:multiply',
      1: 'text-shadow:-5px -2px var(--line),5px 2px #10121466',
      4: 'background:linear-gradient(125deg,#101214 40%,#dbe4eb 49%,#101214 58%);background-clip:text;color:transparent',
      5: 'background:repeating-linear-gradient(45deg,#101214 0 2px,transparent 2px 4px),repeating-linear-gradient(-45deg,#101214 0 2px,transparent 2px 4px);background-clip:text;color:transparent',
      6: 'background:radial-gradient(#101214 45%, transparent 46%) 0 0/6px 6px;background-clip:text;color:transparent',
      7: 'background:radial-gradient(#101214 55%,#fff 56%) 0 0/3px 4px;background-clip:text;color:transparent',
      8: 'color:white;background:var(--accent);border-radius:var(--field);padding:.1em .3em',
    }
    return frame(
      '<b>Forma</b>',
      '.art{background:var(--canvas);outline:1px solid var(--line);outline-offset:-1px}b{font-size:clamp(2rem,14vw,7rem);letter-spacing:-.04em;' + css[n] + '}',
    )
  }
  if (g === 4) {
    const special = [
      'clip-path:polygon(0 16%,10% 12%,14% 0,86% 0,90% 12%,100% 16%,100% 84%,90% 88%,86% 100%,14% 100%,10% 88%,0 84%)',
      'clip-path:polygon(10% 0,90% 0,90% 12%,100% 12%,100% 88%,90% 88%,90% 100%,10% 100%,10% 88%,0 88%,0 12%,10% 12%)',
      'border:9px dotted white',
      'border:12px dotted var(--canvas);outline:1px solid var(--accent)',
      'outline:2px dashed white;outline-offset:-8px',
      'clip-path:polygon(0 0,100% 0,85% 50%,100% 100%,0 100%,15% 50%)',
      'clip-path:polygon(0 0,100% 0,85% 50%,100% 100%,0 100%)',
      'border-radius:20px 20px 20px 0',
      'clip-path:polygon(' +
        Array.from({ length: 30 }, (_, i) =>
          [Math.cos((i * Math.PI) / 15), Math.sin((i * Math.PI) / 15)]
            .map((v) => 50 + v * (i % 2 ? 39 : 50) + '%')
            .join(' '),
        ).join(',') +
        ')',
      'clip-path:polygon(0 0,100% 0,' +
        Array.from({ length: 21 }, (_, i) => 100 - 5 * i + '% ' + (i % 2 ? 88 : 100) + '%').join(',') +
        ')',
    ][n]
    return frame(
      '<b>Forma</b>',
      'b{display:grid;place-items:center;width:64%;height:64%;background:var(--accent);color:white;font-size:clamp(1rem,5vw,2rem);' +
        special +
        '}',
    )
  }
  if (g === 5)
    return frame(
      '',
      '.art{background:' +
        [
          'linear-gradient(125deg,var(--ink),var(--line))',
          'conic-gradient(from 45deg,#101214,var(--line),#101214,var(--line),#101214)',
          'linear-gradient(90deg,#101214,var(--line),#101214)',
          'linear-gradient(90deg,#101214 25%,#10121499 25% 50%,#10121455 50% 75%,#dbe4eb 75%)',
          'linear-gradient(90deg,var(--ink),22%,var(--line))',
          'linear-gradient(135deg,var(--ink),var(--line),white)',
          'linear-gradient(transparent,#101214),linear-gradient(90deg,white,var(--ink))',
          'linear-gradient(0deg,var(--ink),transparent),linear-gradient(90deg,white,var(--line))',
          'repeating-conic-gradient(var(--ink),var(--line) 55deg,var(--ink) 90deg)',
        ][n] +
        '}',
    )
  if (g <= 7) return colourStudy(r)
  if (g === 8)
    return canvas(
      r,
      [
        'ctx.translate(240,128);ctx.rotate(a);for(let x=-280;x<280;x++)box(x,-300,1,600,"hsl(205,70%,"+(50+x*.13)+"%)")',
        'for(let i=0;i<12;i++)box(i*40,0,40,256,"hsl("+((i+floor(p*12))*30)+",70%,56%)")',
        'const grad=ctx.createLinearGradient(0,0,480,0);grad.addColorStop(0,dim);grad.addColorStop(p,light);grad.addColorStop(1,blue);box(0,0,480,256,grad)',
        'for(let i=-10;i<20;i++)line(40*i+p*80,0,40*i+p*80-96,256,20)',
        ...[4, 5, 6].map(
          (i) =>
            'for(let x=0;x<480;x+=4)for(let y=0;y<256;y+=4){const k=' +
            [
              'sin(x/31+a)+cos(y/15+a)+sin((x+y)/29)',
              'sin(x/45+sin(y/12+a)*2)+cos(y/18+a)',
              'sin((x+y)/11+sin(x*.02+a)*5)',
            ][i - 4] +
            ';box(x,y,4,4,"hsl("+(200+k*' +
            (i === 5 ? 120 : 28) +
            ')+",72%,"+(55+18*k)+"%)")}',
        ),
        'for(let i=-10;i<90;i++){line(i*7,0,i*7,256,2,dim);line(i*7+40*sin(a),0,i*7-40*sin(a),256,2)}',
        'dot(240,128,p*300,blue)',
      ][n],
      { intro: '<strong>' + name + '</strong>' },
    )
  const code = [
    'for(let i=-4;i<10;i++)line(190,i*32+a*10,290,i*32-42+a*10,16)',
    'for(let y=0;y<8;y++)for(let x=-1;x<15;x++)box(x*42+(y%2)*17,y*32,41,30,x%2?light:"#000")',
    'for(let j=0;j<4;j++)for(let i=0;i<96;i++){const v=i*tau/96;dot(72+j*110+46*cos(v),128+46*sin(v),8,["black",blue,"white","#e6c245"][i%4])}',
    'for(let i=0;i<3;i++)dot(240+82*sin(i*tau/3),128-82*cos(i*tau/3),36);polygon(240,128,82,3,-Math.PI/2,"#101214")',
    'for(let x=0;x<2;x++)for(let i=0;i<4;i++){const X=155+120*(i%2),Y=48+110*floor(i/2);line(X,Y,X+54,Y+44);line(X+x*54,Y+x*44,155+x*54+120*(1-i%2),Y+x*44);line(X+x*54,Y+x*44,X+x*54,48+x*44+110*(1-floor(i/2)))}',
    'for(let i=0;i<3;i++){ctx.translate(240,128);ctx.rotate(i*tau/3);line(-70,50,90,50,22,[dim,light,blue][i]);line(90,50,72,18,22,[dim,light,blue][i]);ctx.rotate(-i*tau/3);ctx.translate(-240,-128)}',
    'ctx.translate(240,128);ctx.scale(.1+1.6*p,1);ctx.fillStyle=light;ctx.font="bold 68px Plus Jakarta Sans, sans-serif";ctx.fillText("Forma",-108,20)',
    'dot(240+120*cos(a),128,64);for(let x=-20;x<480;x+=12)box(x+p*12,0,7,256,"#101214")',
    'for(let i=0;i<14;i++){const v=i*tau/14+a;polygon(240+88*cos(v),128+88*sin(v),14,3,v+a,blue)}',
  ][n]
  return canvas(r, code, { intro: '<strong>' + name + '</strong>' })
}
