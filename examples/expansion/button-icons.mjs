import { automatic, repeat } from './kit.mjs'

const path = (d, props = '') => '<path d="' + d + '" ' + props + '/>'
const circle = (x, y, r, props = '') =>
  '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" ' + props + '/>'
const fill = 'fill="currentColor"'
const stroke = 'pathLength="1" stroke-dasharray="1"'
const tray = path('M9 44V55H55V44')
const link = 'M27 24L34 17C46 5 61 22 49 33L43 39'
const star = 'M32 7L39 23L57 26L44 39L47 56L32 47L17 56L20 39L7 26L25 23Z'
const hand = 'M14 37L10 21L14 19L24 29L21 10L26 9L34 26L35 8H40L44 29L53 21L57 26L47 49Q25 64 14 37Z'
const face = circle(32, 32, 24, 'fill="var(--paper)"') + path('M22 25V28M42 25V28M21 39Q32 50 43 39')
const css = `
section{display:grid;place-items:center;min-height:210px;overflow:hidden}
svg{display:block;width:120px;overflow:visible;color:var(--accent);stroke:currentColor;stroke-width:3.6;stroke-linecap:round;stroke-linejoin:round;fill:none}
.solid{fill:currentColor;stroke:none}
.quiet{stroke:var(--field-line);opacity:.35}
@media(max-height:380px){.subject{margin-block:.5rem;gap:.55rem}section{min-height:174px}svg{width:105px}}
`

// Each SVG part has its own role. Keep the tray, frame or track stationary
// while the relevant part moves, so a small card still shows the action.
const files = [
  [tray + path('M32 1V33M18 19L32 33 46 19'), 'move(1,0,12-16*Math.abs(Math.cos(Math.PI*p*2.5))*(1-p))'],
  [tray + path('M32 43V12L19 25M32 12L45 25'), 'move(1,0,9-17*s);move(0,0,6*s)'],
  [
    path('M19 32V21A13 13 0 1 1 45 21V32') + path('M11 29H53V55H11ZM32 39V45', 'fill="var(--paper)"'),
    'turn(0,-86*s,19,29)',
  ],
  [
    path('M8 14H43L54 25V58H8Z M42 14V26H54', 'class="quiet"') +
      path('M49 22L28 43C14 57 1 37 12 27L34 5C45-6 60 10 49 20L25 44C19 50 10 41 16 35L33 18'),
    'move(1,6-9*s,-10+20*s)',
  ],
  [
    path('M43 32H69', 'class="quiet" stroke-dasharray="3 5"') +
      '<g>' +
      path('M14 18L54 45') +
      circle(9, 15, 6) +
      '</g><g>' +
      path('M14 46L54 19') +
      circle(9, 49, 6) +
      '</g>',
    'const snip=18*Math.pow(Math.sin(a),2);turn(1,-snip,34,32);turn(2,snip,34,32);move(0,14*s,0)',
  ],
  [
    path('M9 17C41 15 57 19 57 52', stroke) + path('M21 5L8 17 21 29'),
    'parts[0].style.strokeDashoffset=.72*(1-p);move(1,2*(1-p),0)',
  ],
  [
    path('M55 26A24 24 0 1 0 55 40', stroke) + path('M55 9V26H39'),
    'spin(360*p);parts[0].style.strokeDashoffset=.57*(1-p)',
  ],
  [
    path(link) + path('M37 40L30 47C18 59 3 42 15 31L21 25') + path('M23 41L41 23'),
    'const d=11*(1-p);move(0,d,-d);move(1,-d,d);parts[2].style.opacity=p',
  ],
  [
    path(link) +
      path('M37 40L30 47C18 59 3 42 15 31L21 25') +
      path('M23 41L41 23') +
      path('M7 20H16M19 7V16M48 45H57M45 48V57'),
    'const d=10*s;move(0,d,-d);move(1,-d,d);parts[2].style.opacity=1-s;parts[3].style.opacity=s',
  ],
  [path('M13 1V51H63') + path('M1 13H51V63'), 'move(0,6*s,-6*s);move(1,-6*s,6*s)'],
]
const sound = [
  [
    path('M5 24H15L28 14V50L15 40H5Z') +
      repeat(3, (i) =>
        path(
          'M' +
            (36 + i * 7) +
            ' ' +
            (26 - i * 5) +
            'Q' +
            (44 + i * 10) +
            ' 32 ' +
            (36 + i * 7) +
            ' ' +
            (38 + i * 5),
        ),
      ),
    'parts.slice(1).forEach((part,i)=>part.style.opacity=.15+.85*Math.max(0,Math.min(1,3*p-i)))',
  ],
  [
    path('M10 29A22 22 0 0 0 54 29M32 51V60M21 60H43') +
      '<rect x="21" y="4" width="22" height="39" rx="11"/><rect x="26" width="12" rx="6" class="solid"/>',
    'const h=8+21*Math.abs(Math.sin(1.5*a));attr(2,"height",h);attr(2,"y",38-h)',
  ],
  [
    circle(32, 32, 28, 'fill="var(--line)"') +
      repeat(6, () => path('M0 0', 'stroke-width="2.6"')) +
      path('M0 0', 'fill="var(--paper)" stroke-width="2.6"'),
    `const aperture=17-13*s
      const point=(angle,r)=>[32+Math.cos(angle)*r,32+Math.sin(angle)*r]
      const hexagon=Array.from({length:6},(_,i)=>{
        const angle=i*Math.PI/3+.78*s
        const inner=point(angle,aperture)
        attr(i+1,"d","M"+inner+"L"+point(angle+.84,27))
        return inner
      })
      attr(7,"d","M"+hexagon.join("L")+"Z")`,
  ],
  [
    repeat(4, (i) => path('M' + (11 + i * 14) + ' 18V46', 'stroke-width="7"')),
    `parts.forEach((bar,i)=>{
      const inner=i===1||i===2
      const h=6+(10+9*Math.sin(a+i*2))*(1-p)+p*10
      const x=11+14*i+(i===1?-2:2)*p
      bar.setAttribute("d","M"+x+" "+(32-h)+"V"+(32+h))
      bar.style.opacity=inner?1:1-p
     })`,
  ],
  [
    path('M8 37V30A24 24 0 1 1 56 30V37') +
      path('M6 33H19V55H6Z', fill) +
      path('M45 33H58V55H45Z', fill),
    'const beat=Math.pow(.5-.5*Math.cos(3*a),2);move(1,4*beat,-6*beat);move(2,-4*beat,-6*beat)',
  ],
  [
    circle(32, 32, 27) + '<rect x="18" y="18" width="28" height="28" class="solid"/>',
    'attr(1,"rx",14-11*p);scale(1,1-.24*p)',
  ],
  [
    path('M5 22V9H59V49H38') +
      repeat(3, (i) =>
        path(
          'M6 ' +
            (48 - i * 10) +
            'A' +
            (7 + i * 10) +
            ' ' +
            (7 + i * 10) +
            ' 0 0 1 ' +
            (13 + i * 10) +
            ' 55',
        ),
      ),
    'parts.slice(1).forEach((wave,i)=>wave.style.opacity=.15+.85*(.5-.5*Math.cos(a-i*1.25)))',
  ],
  [
    repeat(4, (i) => path('M' + (11 + 14 * i) + ' 53V' + (46 - 12 * i), 'stroke-width="9"')),
    'parts.forEach((bar,i)=>bar.style.opacity=.2+.8*Math.min(1,Math.max(0,4*p-i)))',
  ],
  [
    '<rect x="1" y="16" width="56" height="32" rx="5"/>' +
      path('M63 27V37') +
      repeat(
        4,
        (i) => '<rect x="' + (6 + 12 * i) + '" y="21" width="10" height="22" rx="2" class="solid"/>',
      ),
    'parts.slice(2).forEach((cell,i)=>cell.style.opacity=.12+.88*Math.min(1,Math.max(0,4*p-i)))',
  ],
  [
    path('M6 22Q32 1 58 22') +
      path('M15 32Q32 18 49 32') +
      path('M24 42Q32 36 40 42') +
      circle(32, 51, 2, fill),
    'parts.slice(0,3).forEach((arc,i)=>arc.style.opacity=p===1?1:.25+.75*(.5+.5*Math.cos(a*2+i*1.2)))',
  ],
]
const navigation = [
  [path('M7 32L25 14M7 32L25 50') + path('M7 32H48'), 'attr(1,"d","M7 32H"+(33+27*s))'],
  [path('M10 54L52 12H24M52 12V40') + path('M8 8V56H56'), 'move(0,13*s,-13*s)'],
  [
    path('M8 16H56') + path('M8 32H56') + path('M8 48H56'),
    'const edge=56-32*p;attr(0,"d","M8 "+(16+16*p)+"L"+edge+" 16");attr(2,"d","M8 "+(48-16*p)+"L"+edge+" 48")',
  ],
  [
    path('M27 4V60') +
      path('M8 11H48L57 20L48 29H8Z', 'fill="var(--paper)"') +
      path('M47 35H17L8 44L17 53H47Z', 'fill="var(--paper)"'),
    'turn(1,-17*s,27,20);turn(2,13*s,27,44)',
  ],
  ...[1, -1].map((direction) => [
    path('M9 23V9H23') + path('M41 9H55V23') + path('M9 41V55H23') + path('M41 55H55V41'),
    'const d=' + direction + '*(17*p-8);parts.forEach((_,i)=>move(i,i%2?d:-d,i>1?d:-d))',
  ]),
  [circle(32, 32, 27) + path('M41 14L36 36L23 50L28 28Z', fill), 'turn(1,-105+130*p,32,32)'],
  [
    path('M32 54Q0 14 32 8Q64 14 32 54Z') + circle(32, 25, 6) + path('M17 59H47', 'class="quiet"'),
    'const y=(-23+18*Math.abs(Math.sin(a*2)))*(1-p);move(0,0,y);move(1,0,y)',
  ],
  [
    path('M6 29L32 7L58 29M12 26V55H52V26M25 55V33H40V55') + path('M25 33L40 33V55H25Z', fill),
    'const x=40-13*s;attr(1,"d","M25 33L"+x+" "+(33+4*s)+"V"+(55-4*s)+"H25Z")',
  ],
  [
    path('M10 34L32 23L54 34L32 45Z', 'fill="var(--paper)"') +
      path('M10 27L32 16L54 27L32 38Z', 'fill="var(--line)"') +
      path('M10 20L32 9L54 20L32 31Z', fill),
    'move(0,0,8+9*s);move(2,0,-8*s)',
  ],
]
const social = [
  [
    path(hand, 'fill="var(--line)"') + path(hand, 'fill="var(--paper)"'),
    'const gap=2+13*Math.abs(Math.cos(1.5*a));move(0,-gap,0);move(1,gap,0)',
  ],
  [
    repeat(3, () => path(star)),
    'parts.forEach((node,i)=>{node.setAttribute("transform","translate("+(35*i-3)+" 32) scale(.57) translate(-32 -32)");node.style.fill="currentColor";node.style.fillOpacity=Math.min(1,Math.max(0,p*3-i))})',
  ],
  [
    path('M19 53V26L29 19L33 7Q42 8 38 24H51Q60 24 51 51Z M8 26H18V54H8Z'),
    'turn(0,-25*s+12*Math.sin(3*a)*s,17,47);moveRoot(0,-8*s)',
  ],
  [
    circle(24, 20, 11) + path('M6 54Q6 31 24 34Q42 31 42 54') + path('M41 24H61M51 14V34'),
    'attr(2,"transform","translate(51 24) scale("+Math.sqrt(p)+") translate(-51 -24)")',
  ],
  [
    repeat(3, () => '<g>' + face + '</g>'),
    'parts.forEach((_,i)=>{const x=i-1;attr(i,"transform","translate("+(32+x*36*s)+" "+(41-21*s*(1-Math.abs(x)))+") scale(.58) translate(-32 -32)")})',
  ],
  [
    '<g>' + face + '</g>' + path('M7 54V60H57V54'),
    'attr(0,"transform","translate(32 "+(37-24*s)+") scale("+( .56+.18*s)+") translate(-32 -32)")',
  ],
  [
    path('M16 30L43 16M16 34L43 48', stroke) +
      circle(11, 32, 7, 'fill="var(--paper)"') +
      circle(49, 13, 7, 'fill="var(--paper)"') +
      circle(49, 51, 7, 'fill="var(--paper)"'),
    'parts[0].style.strokeDashoffset=1-p;scale(1,.76+.24*s,11,32)',
  ],
  [path('M32 55V9L14 26M32 9L50 26') + path('M8 58H56', 'class="quiet"'), 'move(0,0,-15*s)'],
  [
    path('M9 10H55V45H27L12 56V45H9Z') + path('M20 24H44M20 33H35'),
    'const size=.45+.62*s;scale(0,size,12,56);scale(1,size,12,56)',
  ],
]

// Include just the helpers used in this download.
const transforms = {
  attr: 'function attr(i,name,value){parts[i].setAttribute(name,value)}',
  move: 'function move(i,x,y){parts[i].setAttribute("transform","translate("+x+" "+y+")")}',
  turn: 'function turn(i,a,x,y){parts[i].setAttribute("transform","rotate("+a+" "+x+" "+y+")")}',
  scale:
    'function scale(i,s,x=32,y=32){parts[i].setAttribute("transform","translate("+x+" "+y+") scale("+s+") translate("+(-x)+" "+(-y)+")")}',
  spin: 'function spin(angle){svg.style.transform="rotate("+angle+"deg)"}',
  moveRoot: 'function moveRoot(x,y){svg.style.transform="translate("+x+"px,"+y+"px)"}',
}
export function buttonIcon(r, head) {
  const [content, action] = [files, sound, navigation, social][r.g - 2][r.n]
  const helpers = Object.entries(transforms)
    .filter(([key]) => action.includes(key + '('))
    .map(([, fn]) => fn)
    .join('\n')
  return automatic(
    r,
    head + '<section><svg viewBox="0 0 64 64" aria-hidden="true">' + content + '</svg></section>',
    css,
    `const svg=document.querySelector("svg")
     const parts=[...svg.children]
     ${helpers}
     function paint(p){
       const a=p*Math.PI*2,s=Math.sin(a/2)
       ${action}
     }`,
  )
}
