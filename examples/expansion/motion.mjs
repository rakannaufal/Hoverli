import { canvas, esc } from './kit.mjs'

const common = `
const s=sin(a/2),u=p*p*(3-2*p),X=240,Y=128
function rect(x,y,w,h,c=blue,r=9){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=c;ctx.fill()}
function label(text,x,y,size=18,c="#132033"){ctx.font='bold '+size+'px "Plus Jakarta Sans",sans-serif';ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle=c===blue?"#095f92":c===light?"#17446b":c;ctx.fillText(text,x,y)}
function ring(x,y,r,w=3,c=blue,end=tau,start=0){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.arc(x,y,max(.1,r),start,end);ctx.stroke()}
function row(k,fn){for(let i=0;i<k;i++)fn(i,i/k)}
function tile(x,y,w,h,turn=0,c=light){ctx.save();ctx.translate(x,y);ctx.rotate(turn);rect(-w/2,-h/2,w,h,c);rect(-w*.36,-h*.34,w*.72,h*.42,dim);line(-w*.32,h*.22,w*.15,h*.22,5,'#095f92');ctx.restore()}
function wave(x,y,w,h,phase,c=blue){row(54,(i,f)=>{const d=abs(h*cos(f*13+phase)*sin(f*22-phase));line(x+w*f,y-d,x+w*f,y+d,3,c)})}
`
const scroll = [
  [
    'tile(240,128,236,196);polygon(355-100*u,222-88*u,100*u,3,a/12,blue)',
    'row(8,i=>tile(224+i*3,126+i,190-90*s,179,-s*.17, i===7?light:dim));line(170,39,170,218,5)',
    'row(8,i=>tile(i*129-480*p,128,119,164,0,i%2?blue:light))',
    'row(2,i=>{tile(177+125*i+(i?1:-1)*70*p,128,126,192);row(15,j=>dot(239+(i?1:-1)*70*p,42+12*j,7+3*sin(j*8),dim))})',
    'row(22,i=>box(34+i*19+(i-11)*s*9,28,19,200,i%2?dim:blue))',
    'row(40,i=>rect(46+i%8*49,11+floor(i/8)*48,45,45*abs(cos(a-i*.17)),i%3?blue:light))',
    'row(12,i=>{let x=105+i%4*88,y=46+floor(i/4)*81-140*(1-u)*sin(i);rect(x-39,y-36,77,70);dot(x+40,y,13)})',
  ],
  [
    'row(12,i=>ring(X,Y,4*pow(1.49,i+p),3,i%2?dim:light))',
    'row(9,i=>tile(60+170*i-610*p,Y,137,120+65*cos(i-4*p),.06*i))',
    'row(4,i=>tile(X,128+(i-1.5)*(10+50*p),128,54,-.2,i%2?blue:light))',
    'dot(240,128,105);ctx.beginPath();ctx.rect(120,12,230*p,235);ctx.clip();dot(240,128,89,dim);dot(240,128,46,light)',
    'ring(X,Y,105);row(9,i=>{ctx.beginPath();ctx.ellipse(X,Y,abs(cos(a+i*.35))*104,104,0,0,tau);ctx.stroke()})',
    'row(17,(i,f)=>row(32,(j,l)=>dot(X+(l-.5)*400*(1-(1-u)*abs(f-.5)),Y+200*(f-.5)+sin(l*tau)*(1-u)*25,2,light)))',
    'dot(X,Y,102,dim);dot(145+p*192,109,57,blue);dot(154+p*175,92,22,light)',
    'row(5,i=>{ctx.filter="blur("+abs(i-4*p)*2+"px)";tile(64+i*90,128,75,100)})',
  ],
  [
    'wave(48,65,390,50*(1-p),a);wave(48,185,390,50*p,-a,light)',
    'ring(70,Y,30,5);ring(410,Y,30,5);dot(70+p*340,Y,17,light)',
    'row(401,i=>dot(40+i,128+54*sin(i*(.03+p*.2)),2))',
    'wave(48,126,390,87,a);box(48+p*390,30,390*(1-p),200,"#f2f8fcc9")',
    'row(8,i=>wave(60,49+i*24,360,10*pow(p,i),a-i))',
    'wave(34,128,412,98*abs(cos(a)),a)',
    'row(4,i=>wave(60,38+i*60,360,26*abs(sin(a+i)),a+i,i%2?blue:light))',
    'wave(36,128,405,92,a,dim);wave(36,128,405*p,92,a)',
    'row(5,i=>line(42,88+i*20,440,88+i*20,2,dim));row(11,i=>{const x=60+36*i,y=90+round(3+sin(i*2)*3)*10;dot(x,y,8,i<11*p?light:blue);line(x+6,y,x+6,y-36)})',
  ],
  [
    'row(5,i=>label("ATLAS",X,214+i*42-168*u,24))',
    'row(7,i=>label("EXPLORE"[i],X+(i-3)*(24+30*p),Y,34))',
    'row(4,i=>label("Horizon",X,128+(i-1.5)*(24+40*p),22))',
    'row(5,i=>label("Perspective",X,38+i*46,12+i*8*s))',
    'label("Motion",X,Y,42);label("01",X,235-p*240,26,blue)',
    'label("Studio ¹",X,105,44);label("1. Atlas, 2026",X,265-70*u,20,blue)',
    'row(6,i=>{const selected=round(p*5)===i,y=28+i*40;if(selected)rect(84,y-18,312,36,light);label("Atlas   /   Chapter 0"+(i+1),X,y,selected?22:19,selected?"#132033":blue)})',
    'row(8,i=>label("FRAGMENT"[i],66+i*50+sin(8*i)*18*s,Y+s*cos(9*i)*86,46))',
  ],
  [
    'row(50,i=>dot(x-i*4,y-14*sin(i*.1),14-i*.26,i?blue:light))',
    'row(160,i=>dot(x-i*2,y+40*sin(i*.04+a),10))',
    'wave(40,128,400,80,0,dim);ring(x,y,56,3);label("Aa",x,y,42)',
    'rect(46,46,388,164);box(46,100,x-46,56,"#095f92");dot(x,128,28,light)',
    'row(60,i=>line(8*i,60,8*i+(x-i*8)*Math.exp(-abs(x-i*8)/75),200,4))',
    'row(12,i=>polygon(X+72*cos(i*tau/12+a),Y+72*sin(i*tau/12+a),26,3,i+a,blue))',
    'row(150,i=>dot(x+.8*i*cos(a+i*.12),y+.8*i*sin(a+i*.12),3))',
    'row(6,i=>ring(x-i*35,y,10+12*i,2,blue,4.3,1.9))',
    'row(24,i=>dot(x+sin(a+i*7)*80,y+cos(a-i*6)*55,2+i%5,i%2?light:blue))',
  ],
  [
    'row(100,i=>line(20+i*4,197,20+i*4,168-128*Math.exp(-abs(x-20-4*i)/46)*abs(cos(i*5)),5))',
    'tile(X,Y,204,144,.3*cos(a));line(x,54,x+55,192,12,"#ffffff99")',
    'row(30,i=>line(20,12+i*8,x+37*sin(i*.6+a),12+i*8,4))',
    'row(75,i=>box(18+i*6,44+140*abs(sin(i+a)),5,50+55*cos(i*.44+a)))',
    'row(420,i=>{const j=i%30*16,k=floor(i/30)*18;dot(j,k,1+7*Math.exp(-abs(j-x)/74))})',
    'row(44,i=>rect(20+i%11*40,43+floor(i/11)*42,38*abs(cos(a-i*.2)),38))',
    'tile(X,Y,248,174);ctx.beginPath();ctx.arc(x,y,44,0,tau);ctx.clip();box(0,0,480,256,dim);wave(20,Y,440,64,0,light)',
    'row(34,i=>polygon(240+sin(i*4)*(40+s*147),128+cos(i*3)*(24+76*s),23,3,a+i,blue))',
  ],
  [
    'row(2,i=>ring(192+i*96,128,43-24*s,6))',
    'row(3,i=>dot(68+340*p,74+54*i,18))',
    'ring(92+296*p,Y,25);ring(92+296*p,Y,45+8*cos(a*2));tile(92+296*p,Y,44,44)',
    'tile(X,Y,180*(1-p),124*(1-p));row(2,i=>dot(240+(i?1:-1)*146*(1-p),Y,15))',
    'row(4,i=>tile(X+(i-1.5)*(113-98*p),Y,89,113))',
    'row(2,i=>tile(X+(i?1:-1)*(16+100*p),Y,148,120))',
    'tile(X,Y,165,120,1.6*(1-p))',
    'row(4,i=>rect(30+i*108,98,92,60,i===min(3,floor(p*4))?light:dim));dot(45+390*p,128,14)',
    'rect(168,18,144,220,light,61);row(2,i=>rect(176+i*66,32,61,90,p>i*.4?blue:dim,22))',
    'line(48,Y,440,Y,55);line(49,Y,46+384*p,Y,5+55*p,"#095f92");ring(46+384*p,Y,5+26*p,2,light)',
  ],
  [
    'const active=round(p*8);rect(27,104,426,48,dim);row(9,i=>{const y=Y+(i-active)*52;label(i+1,62,y,16,i===active?light:blue);line(98,y,384-64*cos(i*3),y,i===active?9:4,i===active?light:blue)})',
    'const page=min(3,floor(4*p));row(4,i=>{const x=X+(i-page)*422;rect(x-182,25,364,206,i===page?light:dim);label((i+1)+" / 4",x,72,26,"#132033");row(4,j=>line(x-129,121+20*j,x+119-(j%3)*22,121+20*j,5,"#263355"))})',
    'const focus=round(4*p);row(5,i=>{const y=58+114*(i-focus);label("¶ "+(i+1),56,y+22,20,light);row(3,j=>line(96,y+j*25,415-46*((i+j)%3),y+j*25,6,i===focus?light:dim))})',
    'const diff=p<.5?1:6;row(10,i=>{const y=Y+(i-diff)*40;const changed=i===1||i===6;if(changed)rect(22,y-17,436,34,dim);label(i===1?"−":i===6?"+":String(i+1),51,y,20,light);line(88,y,390+34*sin(i),y,5,changed?light:blue)})',
    'const time=p*9;row(13,i=>{const x=X+(i-time)*60;rect(x-28,72,55,76,i%2?blue:light);label("0:"+String(i).padStart(2,"0"),x,46,14,light);line(x-27,170,x+27,170,6,dim)});wave(2,201,476,25,a);line(X,66,X,233,4,"white");dot(X,64,7,"white")',
    'const v=(p*15)%6;row(11,i=>{const j=i-5,y=Y+48*(j+floor(v)-v);label(String((j+floor(v)+6)%6+1)+" / 6",X,y,24,abs(y-Y)<24?light:blue)});line(116,Y,156,Y,3,light);line(324,Y,364,Y,3,light)',
    'const v=p*p*10;row(16,i=>{const y=128+(i-v)*42;line(198,y,421-45*cos(i),y,6,abs(y-Y)<=21?light:dim)});ring(94,127,55,4,blue,Math.PI,0);line(94,127,94-48*cos(p*Math.PI),127+48*sin(p*Math.PI),5,light);label((.5+1.5*p).toFixed(1)+"×",94,93,23)',
    'row(12,i=>{const x=64+123*(i-9+9*p);tile(x,Y,106,122,0,i%2?blue:light);label(i+1,x,218,17,light)});line(22,26,22,230,6,dim);dot(22,28+200*p,9,light)',
  ],
  [
    'z=1+p*3',
    'z=2.2-1.4*p',
    'z=p<.5?.5:1',
    'z=[.6,1.4,2,1][min(3,floor(4*p))]',
    'z=1+(p>.3&&p<.75?1.4:0)',
    'z=1+2*Math.exp(-abs(x-j)/60)',
    'z=i===round(4*p)?2:.55',
  ],
  [
    'ctx.save();ctx.translate(X,Y);ctx.rotate(.48*cos(a));rect(-101,-63,202,126,light);rect(-84,-46,168,35+28*cos(a),blue);label("Atlas",0,31+8*cos(a),23,"#132033");ctx.restore()',
    'row(4,i=>tile(105+i*76+12*i*cos(a),128+10*sin(a)*i,116,145))',
    'row(6,i=>tile(66+i*143-354*p,128,110,170))',
    'dot(X,Y,100,dim);dot(240+65*cos(a),128+65*sin(a),30,light)',
    'row(4,i=>tile(90+i*100+35*s*cos(a*6+i),Y,80,120,s*cos(a*7+i)))',
    'row(45,i=>dot(i*11,99+sin(i)*56+p*p*340,6))',
    'row(5,i=>line(62+85*i,i%2?25:90,62+85*i,i%2?166:236,7));dot(40+400*p,128-95*cos(a*2),13,light)',
    'line(68,128-73*(1-u),412,128+73*(1-u),6);dot(X,Y,14,light)',
    'ring(X,Y,96);polygon(X,Y,68,3,a,light);label("N",240,17)',
    'ring(X,Y,72);ring(X+64*(1-p),Y+44*(1-p),56,3,light);dot(X,Y,8)',
  ],
]

export function gestures(r) {
  const { g, n, t } = r
  const detail =
    g === 8
      ? `row(5,i=>{let z,j=60+i*89;${scroll[g][n]};tile(j,Y,56*z,76*z);if(z>1.2)label(i+1,j,Y-9*z,18,"#132033")})`
      : scroll[g][n]
  const scene = canvas(r, common + 'const x=60+360*p,y=128+43*sin(a);' + detail, {
    drawsText: detail.includes('label('),
    intro: '<div class="legend">' + esc(r.name) + '</div>',
    drag: g >= 4 && g !== 7,
    label: g === 2 || g === 7 ? t('Gulir', 'Scroll') : t('Gerakan', 'Gesture'),
  })
  if (g === 7) scene.css += '@media(max-height:370px){.subject{gap:9px;margin-block:8px}}'
  if (g < 4 || g === 7) {
    const el = '.art'
    scene.css +=
      el +
      '{height:auto;aspect-ratio:15/8;overflow:auto;scrollbar-width:thin;overscroll-behavior:contain}canvas{position:sticky;top:0}' +
      el +
      '::after{content:"";display:block;height:100%}'
    scene.js += `
 const viewport=canvas.parentElement
 viewport.tabIndex=0
 viewport.setAttribute('aria-label',${JSON.stringify(t('Gulir untuk mengatur posisi', 'Scroll to adjust position'))})
 viewport.addEventListener('scroll',()=>{
 const fraction=viewport.scrollTop/Math.max(1,viewport.scrollHeight-viewport.clientHeight)
 ${r.type === 'A' ? 'stop();paint(fraction)' : 'control.value=String(100*fraction);change()'}
 })`
  } else if (r.type === 'A') {
    scene.js += `
 canvas.addEventListener('pointermove',event=>{stop();const bounds=canvas.getBoundingClientRect();paint(Math.max(0,Math.min(1,(event.clientX-bounds.left)/bounds.width)))})`
  }
  return { ...scene, simulation: g === 2 || g === 6 || g === 9 }
}
export function stage(r, body, options = {}) {
  return canvas(r, common + body, {
    drawsText: body.includes('label('),
    intro: '<div class="legend">' + esc(r.name) + '</div>',
    ...options,
  })
}
