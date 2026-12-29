import { audioEditor } from './audio.mjs'
import { mediaTools } from './media-tools.mjs'
import { photoEditor } from './photo-editor.mjs'
import { stage } from './motion.mjs'
import { esc, still } from './kit.mjs'
const tapes = [
  'w=68+212*p;x=w',
  'x=70+268*p;w=x',
  'offset=p*87',
  'x=35+174*p;w=149',
  'x=185;line(56+360*p,28,56+360*p,221,4,light)',
  'w=195*(1-p);x=w',
  'w=225;x=225;const step=p<.5?16:4;for(let i=0;i<390;i+=step)box(40+i,25,step-1,45,cos(i*.06)>.1?light:blue)',
  'x=floor(p*4)*70;w=x',
  'w=180+120*p;x=w;rect(40,50,w,32)',
  'x=180;w=180;ctx.strokeStyle=light;ctx.strokeRect(55+32*p,32,370-64*p,192)',
]
export function media(r) {
  const { n, g, t, name } = r
  const head = '<div class="legend">' + esc(name) + '</div>'
  if (g === 8)
    return stage(
      r,
      [
        'row(80,i=>{const q=i*tau/80,d=69+34*sin(i+a);line(X+35*cos(q),Y+35*sin(q),X+d*cos(q),Y+d*sin(q),4)})',
        'row(1350,i=>box(14+i%90*5,17+floor(i/90)*15,5,15,"hsl(201,74%,"+(44+32*sin(i*.23+a)*cos(i*.32))+ "%)"))',
        'row(560,i=>dot(240+116*sin(i*.03+a),128+90*cos(i*.05+a),2))',
        'row(18,i=>{const x=32+i*24;line(x,225,x,131+64*cos(i*.34+a),12,dim);box(x-7,51+20*cos(i*.34+a*.3),14,5)})',
        'wave(39,132,401,84,a);ring(X,Y,46+44*abs(sin(a*2)),5,light)',
        'row(540,i=>dot(43+i%30*14,32+floor(i/30)*11+19*sin(i*.27+a),3))',
        'line(54,128,426,128,6,dim);dot(240+171*cos(a),128,15);label(cos(a).toFixed(2),240,73,26)',
      ][n],
    )
  if (g === 6 || g === 7) return audioEditor(r)
  if (g === 3)
    return stage(
      r,
      `let w=166,x=184,offset=0;${tapes[n]}
 rect(40,91,w,56,light)
 rect(44+x,91,388-x,56,blue)
 ctx.globalAlpha=1
 wave(43,177,390,20,offset/20)
 const visible=min(w,x)
 if(visible>32)label("A",40+visible/2,120,19,"#132033")
 if(388-x>32)label("B",44+x+(388-x)/2,120,19,"#132033")
 line(42+x,63,42+x,200,3,light)`,
    )
  if (g < 2) return photoEditor(r)
  if (g !== 2) return mediaTools(r)
  const effect = [
    'grayscale(.8) contrast(1.7)',
    'saturate(1.9) hue-rotate(40deg)',
    'invert(.9) hue-rotate(18deg)',
    'sepia(1) saturate(4)',
    'grayscale(.2)',
  ][n]
  const file = ['district', 'valley', 'ridge', 'coast', 'ridge'][n] + '.webp'
  const photo =
    head + '<div class="art"><img alt="' + t('Lanskap', 'Landscape') + '" src="' + file + '"></div>'
  const css = `.art{position:relative;background:var(--second);${n === 4 ? 'padding:1rem;border-inline:14px dashed white' : ''}}img{aspect-ratio:2/1;object-fit:cover;filter:${effect}}`
  return still(r, photo, css, [file])
}
