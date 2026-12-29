import { layoutControls } from './workspaces.mjs'
import { pagedMedia } from './paged-media.mjs'
import { typesetting } from './typesetting.mjs'
import { lettering } from './lettering.mjs'
import { kineticType } from './kinetic-type.mjs'
import { reading } from './reading.mjs'
import { canvas, repeat, still, slider } from './kit.mjs'
export function print(r) {
  const { g, n, t, name } = r
  const full = t(
    'Cahaya memantul di permukaan danau. Dari tepian, garis bukit tampak biru menjelang senja.',
    'Light reflects across the lake. From the shore, the hills turn blue as evening approaches.',
  )
  const title = t('Danau di kaki bukit', 'Lake below the hills')
  const caption = '<div class="legend">' + name + '</div>'
  if (g >= 2 && g <= 4) return typesetting(r, caption, title, full)
  if (g < 6) return lettering(r, caption)
  if (g === 7) return kineticType(r, caption)
  if (g === 6) {
    const styles = [
      // Only the near side of the cylinder is visible. Compress each
      // letter along its tangent as it turns away from the reader.
      `const rotation=a*.5-.45*sin(a)
 const angle=((i-4)*Math.PI/9-rotation+Math.PI*2.5)%Math.PI-Math.PI/2
 x=240+sin(angle)*205;s=.88+.46*cos(angle);sx=cos(angle)`,
      's=.2+2*((p+i/9)%1);x=240+91*s*cos(i*.69);y=128+67*s*sin(i*.69)',
      'y=125+sin(a-i*.49)*54',
      'x+=sin(a-i*.3)*40;y=120+25*cos(a-i*.3);turn=sin(a-i*.3)*.7',
      'x=240+120*cos(a+i*tau/9);y=128+90*sin(a+i*tau/9);turn=a+i*tau/9+Math.PI/2',
      'x=240+104*cos(a+i*tau/9);y=128+100*sin(a+i*tau/9)',
      'x=((i*51+p*480)%480)',
      'x=240+(i-4)*(29+15*sin(a));turn=.45*cos(a)*(i%2?1:-1)',
      'x+=140*cos(i*4)*p;y+=125*sin(i*4)*p;turn=p*i',
    ]
    const code = `ctx.textAlign="center";ctx.textBaseline="middle";ctx.font="bold 45px Plus Jakarta Sans, sans-serif"
 Array.from('PANORAMIC').forEach((letter,i)=>{
 ctx.save();ctx.fillStyle=i%2?blue:light
 let x=240+(i-4)*42,y=128,s=1,sx=1,sy=1,turn=0,skew=0
 ${styles[n]}
 ctx.translate(x,y);ctx.rotate(turn);ctx.transform(s*sx,0,skew,s*sy,0,0);ctx.fillText(letter,0,0);ctx.restore()
 })`
    return canvas(r, code, { intro: caption, poster: n === 0 ? 0 : undefined })
  }
  if (g === 8) return reading(r, caption, title)
  return pagedMedia(r, caption, title, full)
}

export function layout(r) {
  const { t, g, n, type, name } = r
  const intro = '<div class="legend">' + name + '</div>'
  if (g === 7 || g === 8 || (g === 6 && n === 1)) return layoutControls(r)
  if (g === 0 || g === 6) {
    const cols =
      g === 0
        ? [
            '2fr 1fr 1fr',
            '2fr 1fr',
            '1fr',
            '1fr 2fr 1fr',
            'repeat(3,1fr)',
            '1.618fr 1fr',
            '1fr 1fr',
            '1fr 2fr',
            '1fr 1fr',
            'repeat(3,1fr)',
          ][n]
        : 'repeat(3,minmax(0,1fr))'
    const style =
      g === 0
        ? [
            'i:first-child{grid-row:span 2;background:var(--contour-sky)}i:last-child{background:var(--paper);color:var(--ink)}',
            'i:nth-child(even){transform:translate(-20%,14%)}',
            'i{height:16px}',
            'section{transform:rotate(-8deg);scale:.78}',
            'section{border-radius:50%}i{border-radius:50%}',
            'i:first-child{grid-row:span 3}',
            'i:nth-child(3){grid-column:span 2;transform:skewY(-8deg)}',
            'i:nth-child(1),i:nth-child(4){grid-column:span 2}',
            'i:nth-child(1),i:nth-child(4){background:var(--accent);color:white}',
            'i{border-radius:0}',
          ][n]
        : ''
    const count = g === 0 ? [6, 4, 7, 6, 9, 4, 5, 6, 4, 9][n] : [4, 6, 7, 5, 3, 5, 6, 5][n]
    const grid = intro + '<section>' + repeat(count, (i) => '<i>' + (i + 1) + '</i>') + '</section>'
    const css =
      'section{display:grid;height:210px;grid-template-columns:' +
      cols +
      ';gap:8px;position:relative;overflow:hidden;border-radius:var(--radius)}i{display:grid;place-items:center;background:var(--second);box-shadow:inset 0 0 0 1px var(--line);border-radius:var(--field);font-style:normal;font-weight:700;color:var(--ink)}i:nth-child(3n+1){background:var(--contour-sky);color:var(--ink)}' +
      style
    if (type === 'A')
      return canvas(
        r,
        'const w=120+66*sin(a);box(22,20,w,216);box(w+30,20,428-w,102,light);box(w+30,130,428-w,106,dim)',
        { intro },
      )
    if (type === 'S')
      return still(
        r,
        grid,
        css +
          (g === 6
            ? [
                'section{display:flex;flex-wrap:wrap}i{flex:1 1 calc((360px - 100%)*999)}',
                '',
                'i:last-child{grid-column:2}',
                'section{display:flex;flex-wrap:wrap}i{flex:1 0 30%}',
                'i{align-content:end;padding-bottom:1rem}',
                'section{grid-template-areas:"a a a" "b c d" "b e e"}i:first-child{grid-area:a}i:last-child{grid-area:e}',
                '',
                'i:first-child{grid-column:span 2}i:last-child{grid-row:span 2}',
              ][n]
            : ''),
      )
  }
  if (g === 1 && n === 2)
    return slider(
      r,
      '<div class="surface"><div class="note">' +
        t('Biaya per bulan', 'Monthly cost') +
        '</div><strong class="lead" id="price"></strong></div>',
      '',
      `function paint(p){const seats=1+Math.round(p*19);value.textContent=seats;document.querySelector('#price').textContent=new Intl.NumberFormat('${t('id-ID', 'en-US')}',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(49000*seats)}`,
      t('Anggota', 'Seats'),
    )
  return null
}
