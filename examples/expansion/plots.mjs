import { diagram } from './diagrams.mjs'
import { stage } from './motion.mjs'
const charts = [
  [
    'row(6,i=>{line(X,24,240,228,1,dim);dot(X+(i%2?-1:1)*d[i]*1.6,32+i*38,9)})',
    'row(6,i=>rect(43+i*24,24+i*36,d[i]*2.45,22))',
    'row(6,i=>ring(X,Y,18+16*i,11,i%2?light:blue,d[i]*.06))',
    'row(36,i=>{let b=i*tau/36,h=49+d[i%6]*.7;line(X+35*cos(b),Y+35*sin(b),X+h*cos(b),Y+h*sin(b),7)})',
    'row(6,i=>row(floor(d[i]/10),j=>polygon(65+j*38,34+i*38,13,5,-1.57,blue)))',
    'row(3,i=>dot(100+142*i,128,6*sqrt(d[i]),i%2?light:blue))',
  ],
  [
    'row(3,i=>row(6,j=>rect(72+i*138+j*5,34+j*27,107-10*j,25,j%2?dim:blue)))',
    'row(4,i=>row(90,j=>{let w=35*pow(sin(j*.035),1+i);box(88+i*103-w,36+j*2,w*2,2)}))',
    'row(14,i=>row(round(2+8*abs(sin(i*.38))),j=>dot(44+i*30,216-j*18,7)))',
    'row(90,i=>{dot(60+4*i,192-123*sin(i*.035),4);line(60+4*i,201,60+4*i,213,1)})',
    'line(62,209,418,42,3,dim);row(50,i=>dot(62+7*i,210-3*i+6*sin(i),4))',
    'line(36,Y,444,Y);row(50,i=>dot(44+i*8,Y+63*sin(i*73),5,light))',
    'row(3,i=>line(42,54+74*i,438,54+74*i,2,dim));row(41,i=>dot(62+i*9,Y+45*cos(32*i),5))',
    'row(14,i=>{line(31+i*29,33+i*13,60+i*29,33+i*13,4);line(60+i*29,33+i*13,60+i*29,46+i*13,4)})',
  ],
  [
    'polygon(X,146,140,3,-1.57,dim);row(18,i=>dot(X+53*cos(76*i),134+49*sin(i),6,light))',
    'row(35,i=>dot(65+i%7*58,34+floor(i/7)*46,4+16*abs(cos(7*i))))',
    'row(25,i=>dot(120+i%5*60,32+floor(i/5)*46,18-abs(i%5-floor(i/5))*3,i%2?dim:light))',
    'row(70,i=>dot(241+114*cos(i),126+94*cos(i+1),5))',
    'row(300,i=>dot(X+.44*i*cos(i*.08),Y+.35*i*sin(i*.08),3))',
    'row(78,i=>{let x=32+i%13*34,y=30+floor(i/13)*39;line(x,y,x+15*cos(i),y+17*sin(i));dot(x,y,3)})',
    'row(12,i=>row(90,j=>dot(60+j*4,31+i*17+14*sin(j*.16+i*.2),2)))',
    'row(14,i=>ring(X+17*sin(i),Y,18+i*6,2))',
    'row(8,i=>{const angle=i*tau/8,x=cos(angle),y=sin(angle);line(X,Y,X+129*x,Y+76*y);label(i+1,X+149*x,Y+97*y)})',
    'row(4,i=>{const x=75+i*110;dot(x,Y,47);dot(x-15,118,5,dim);dot(x+15,118,5+i,dim);line(x-14,149,x+14,136+7*i,4,dim)})',
  ],
  [
    'row(4,i=>row(5,j=>dot(42+i*108+j*16,186-d[(i+j)%6],5)))',
    'row(230,i=>dot(X+i*.49*cos(i*.15),Y+i*.49*sin(i*.15),4))',
    'row(78,i=>line(45+i*5,72,45+i*5,189,1+i%4,i%2?light:dim))',
    'row(86,i=>line(50+i*4,48+i%7*24,50+i*4,59+i%7*24,3))',
    'row(85,i=>box(37+i*5,68+36*sin(i*.19),5,84+22*cos(i*.2)))',
    'row(12,i=>box(41+i*32,137+57*cos(i*.47),31,31,i<7?blue:light))',
    'row(11,i=>{line(55+33*i,145-d[i%6],55+33*i,145-d[(i+1)%6],3+i%5);line(55+33*i,145-d[(i+1)%6],88+33*i,145-d[(i+1)%6],3)})',
    'row(9,i=>row(i%4+2,j=>label(i%2?"×":"○",68+i*43,56+j*32,25)))',
    'row(13,i=>{const x=41+33*i,y=164-d[i%6];line(x,y-30,x,y+62);box(x-9,y,18,32,i%2?light:dim)})',
    'row(64,i=>box(50+i*6,36,6,167*abs(sin(i*.16)),"#ffae86"))',
  ],
]
const geo = [
  [
    'rect(10,10,460,236,p>.5?light:"#f2f8fc",24)',
    'ctx.translate(X,Y);ctx.rotate((1-p)*1.34);ctx.translate(-X,-Y)',
    'line(60,220,60+310*p,220,6);label(round(100*p)+" km",X,202)',
    'label((p*180-90).toFixed(2)+"°",X,218)',
    'ctx.translate(0,90*p);ctx.scale(1,1-.7*p)',
    'ctx.translate(X,Y);ctx.rotate(a);ctx.translate(-X,-Y)',
    'ring(X,Y,23+90*p,4)',
    'line(70,180,89+282*p,68);line(89+282*p,68,411,176)',
  ],
  [
    'box(220,39,19,182,dim)',
    'ctx.scale(1,1-.4*p);ctx.translate(0,p*76)',
    'ctx.translate(480*p,0);ctx.scale(1-2*p,1)',
    'ctx.translate(114*p-57,0)',
    'ctx.translate(-240*p,0);ctx.scale(1+p,1)',
    'ctx.globalAlpha=1-.85*p',
    null, // Linked Crosshairs uses two aligned series.
    null, // Data Point Pinning keeps a reference while the cursor moves.
    'ctx.globalAlpha=.25;rect(47,78,385,80);ctx.globalAlpha=1',
  ],
  [
    'row(3+round(8*p),i=>rect(50+i*366/(3+round(8*p)),186-d[i%6],322/(3+round(8*p)),d[i%6]))',
    'row(4,i=>line(42,Y,42+388*u,Y+(i-1.5)*57*u,9+7*i))',
    'row(6,i=>rect(44+i%3*(130+51*p)-70*p,34+floor(i/3)*97,121+48*p,91,i%2?dim:blue))',
    'row(4,i=>ring(X,Y,39+20*i,17,i%2?dim:blue,(1+p)*Math.PI))',
    'row(12,i=>line(X,Y,X+182*u*cos(i),Y+92*u*sin(i),5))',
    'row(80,i=>{if(i<80*p)dot(44+5*i,191-124*sin(i*.04),4)})',
    'row(42,i=>polygon(39+i%7*69+17*sin(i+a),26+floor(i/7)*43,28,5,a+i,i%2?dim:blue))',
    'row(18,i=>ring(X+14*sin(a+i*.17),Y,i*9,3))',
    'row(40,i=>polygon(66+i%10*39,52+floor(i/10)*51,14,5,-1.57,i<40*p?light:dim))',
  ],
]
function comparePoints(r) {
  const { t, n } = r
  const pin = n === 7
  const day = t('Hari', 'Day')
  const opens = t('Dibuka', 'Opens')
  const saves = t('Disimpan', 'Saves')
  const anchor = t('Acuan', 'Pinned')
  const choose = t('Sematkan', 'Pin point')
  const release = t('Lepas', 'Unpin')
  const body = `
    const index=round(p*5), x=i=>55+i*74
    const cursor=x(index)
    const time="${day} "+(index+1)
    value.textContent=time
    function series(values,base,scale,color){
      const y=i=>base-values[i]*scale
      line(36,base,444,base,2,dim)
      row(5,i=>line(x(i),y(i),x(i+1),y(i+1),4,color))
      row(6,i=>dot(x(i),y(i),i===index?8:4,color))
      return y
    }
  `
  const chart = pin
    ? `
      const y=series(opens,184,1.18,blue)
      const held=reference===index
      const current=opens[index]
      const delta=current-opens[reference]
      const difference=reference<0?"":(delta>0?"+":"")+delta
      const note=reference<0?"":"${anchor} "+(reference+1)+" · "+opens[reference]
      label("${opens}   "+current,115,30,22,blue)
      if(reference>=0){
        label(note,349,30,21,light)
        line(x(reference),y(reference)+12,x(reference),183,2,light)
        ring(x(reference),y(reference),13,4,light)
        label("Δ  "+difference,X,219,24,light)
      }
      if(!held)ring(cursor,y(index),12,2,blue)
      pin.textContent=held?"${release}":"${choose}"
      const description=time+", ${opens} "+current+(note?", "+note+", Δ "+difference:"")
      canvas.setAttribute("aria-label",description)
      control.setAttribute("aria-valuetext",description)`
    : `
      const top=series(opens,112,.65,blue)
      const lower=series(saves,234,1.5,light)
      ctx.setLineDash([5,5])
      line(cursor,44,cursor,114,3,'white')
      line(cursor,164,cursor,240,3,'white')
      line(36,top(index),444,top(index),1.5,blue)
      line(36,lower(index),444,lower(index),1.5,light)
      ctx.setLineDash([])
      dot(cursor,top(index),8,blue)
      dot(cursor,lower(index),8,light)
      label("${opens}   "+opens[index],X,21,23,blue)
      label("${saves}   "+saves[index],X,143,23,light)
      const description=time+", ${opens} "+opens[index]+", ${saves} "+saves[index]
      canvas.setAttribute("aria-label",description)
      control.setAttribute("aria-valuetext",description)`
  const demo = stage(r, body + chart, {
    label: t('Periode', 'Period'),
    init: `const opens=[82,32,69,54,93,61]
      control.step=20
      control.value=40
      ${
        pin
          ? `const pin=document.querySelector('#pin')
             let reference=1
             pin.addEventListener('click',()=>{
               const index=control.valueAsNumber/20
               reference=reference===index?-1:index
               change()
             })`
          : 'const saves=[12,26,19,34,42,22]'
      }`,
    afterRange: pin ? `<button type="button" id="pin">${choose}</button>` : '',
  })
  if (pin) {
    // Wrap the action below the range when text scaling leaves too little
    // room for the track, even when the viewport itself has not changed.
    demo.css += `.subject{display:flex;flex-wrap:wrap;align-items:center;justify-content:center}
      main>.legend{width:100%}
      main>.art{flex:none;max-width:100%}
      main>.art+div{flex:1 1 9rem}
      #pin{min-width:min(7.75rem,100%);padding-inline:.6rem}`
  }
  return {
    ...demo,
    simulation: true,
    task: pin
      ? t(
          'Geser ke satu hari, sematkan titiknya lalu geser lagi. Kembali ke titik itu untuk melepasnya.',
          'Choose a day, pin its point, then move to another day. Return to the pinned day to unpin it.',
        )
      : t(
          'Geser periode untuk membandingkan dua grafik pada hari yang sama.',
          'Move the slider to compare two charts on the same day.',
        ),
    why: pin
      ? t(
          'Nilai acuan tetap terlihat saat membandingkan hari lain.',
          'A fixed reference makes comparisons across days easier.',
        )
      : t(
          'Satu penunjuk waktu menyelaraskan dua skala angka.',
          'A shared time cursor aligns two different scales.',
        ),
    result: pin
      ? t(
          'Cincin menandai acuan. Δ menunjukkan selisih nilai terpilih terhadap acuan.',
          'A ring marks the reference. Δ is the selected value minus the pinned one.',
        )
      : t(
          'Garis putus-putus melewati hari yang sama pada kedua grafik.',
          'The dashed cursor crosses the same day on both charts.',
        ),
  }
}
export function plots(r) {
  const { g, n, t } = r
  if (g === 8 && (n === 6 || n === 7)) return comparePoints(r)
  let body = charts[g]?.[n]
  if (g === 4 || g === 5) return diagram(r)
  if (g === 6 || g === 7) {
    body = `${g === 7 ? geo[0][n] : ''};row(24,i=>{const x=64+i%6*69,y=54+floor(i/6)*44+10*cos(i);${
      g === 7
        ? 'polygon(x,y,23,6,0,"#3d749c88");dot(x,y,3,light)'
        : [
            'box(x-22,y-14,44,28,i%2?dim:blue)',
            'ring(x,y,15+i%13,2)',
            'rect(x,y-i%6*6,31,40+i%6*6,blue)',
            'polygon(x,y,9+i%11,3,-1.57,blue)',
            'dot(x,y,5+i%14)',
            'line(X,Y,x,y,2)',
            'polygon(x,y,23,6,0,i%2?dim:blue)',
            'line(x,48,x,212,2);dot(x,y,9)',
            'line(x,y,x+54,y,5);ring(x,y,6,3,light)',
          ][n]
    }})`
  } else if (g === 8)
    body = geo[1][n] + ';row(6,i=>{rect(49+70*i,181-d[i],25,d[i],dim);dot(61+70*i,181-d[i],6,light)})'
  else if (g === 9) body = geo[2][n]
  return {
    ...stage(r, 'const d=[82,32,69,54,93,61];' + body, { label: t('Tampilan', 'View') }),
    simulation: g >= 4,
  }
}
