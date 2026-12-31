"""Procedural mountain and reservoir panorama for the water wheel exercise."""
from pathlib import Path
from PIL import Image,ImageDraw
import numpy as np

root = Path(__file__).resolve().parents[2]/'examples/art'
root.mkdir(parents=True,exist_ok=True)
rng=np.random.default_rng(2189)
w,h=2400,1300
x,y=np.meshgrid(np.arange(w)/w,np.arange(h)/h)
def noise(sw,sh):
    cells = rng.normal(size=(sh,sw)).astype(np.float32)
    return np.asarray(Image.fromarray(cells).resize((w,h),Image.Resampling.BICUBIC))
def fractal():
    return sum(noise(4<<i,3<<i)*.64**i for i in range(9))
def mix(a,b,m):
    return np.asarray(a)+(np.asarray(b)-a)*np.clip(m[...,None],0,1)
n=fractal()
sky=mix([45,129,208],[219,241,255],y*2+n*.03)
sky=mix(sky,[252,254,243],np.maximum(0,noise(12,16)+n*.38-.6)*np.clip((y-.1)*3,0,.55))
sun=np.hypot((x-.635)*w/h,y-.34)
sky=mix(sky,[255,242,193],np.exp(-sun*7)*.95)
sky[sun<.067]=[255,252,233]
edges=np.arange(w)
ridges=[
 ([.15,.32,.27,.38,.44,.41,.50,.47,.39,.33,.31],[114,174,202]),
 ([.34,.36,.48,.47,.53,.51,.56,.49,.52,.40,.40],[66,143,179]),
 ([.43,.42,.55,.57,.64,.68,.61,.58,.45,.36,.24],[34,112,155]),
 ([.33,.48,.52,.62,.65,.7,.73,.66,.57,.49,.42],[21,84,116]),
 ([.5,.48,.60,.67,.75,.78,.74,.72,.67,.57,.53],[20,66,87])
]
land=sky
def edge(scale):
    return scale*sum(np.interp(edges,np.linspace(0,w,16<<i),rng.normal(size=16<<i))*.625**i for i in range(8))
for i,(curve,col) in enumerate(ridges):
    crest=np.interp(edges,np.linspace(0,w,len(curve)),curve)+edge(.032 if i<3 else .014)
    delta = y-crest
    fog=np.clip(delta*3.1,0,.84)
    plane=mix(col,[178,212,220],fog*.55)
    plane+=((np.gradient(crest)*-420)[None,:]+n*3).clip(-16,16)[...,None]
    plane=mix(plane,[236,240,222],np.exp(-sun*5)*(.78-i*.15))
    land=np.where((delta>=0)[...,None],plane,land)
lake = .73
waves = noise(80,550)*.45+noise(24,340)*.95+noise(5,120)
row=np.clip(((2*lake-y)*h+waves*(y-lake)*40).astype(int),0,h-1)
reflection=land[row,edges[None,:]]
liquid=mix([135,213,226],[22,117,155],(y-lake)*3.0+waves*.03)
liquid=mix(liquid,reflection,.6-waves*.067)
liquid+=np.clip(1-np.abs(x-.633+waves*.04)*10,0,1)[...,None]*np.array([90,70,38])
land=np.where((y>lake)[...,None],liquid,land)
canvas=Image.fromarray(np.uint8(np.clip(land+rng.normal(0,1,(h,w,1)),0,255)))
draw=ImageDraw.Draw(canvas)
for c,s,base in [('#14455c',.05,[.54,.68,.79,.84,1.14,1.17,1.12,.91,.79,.73,.67]),('#0b3448',.14,[.60,.79,.87,1.01,1.12,1.16,1.25,1.05,.99,.79,.70])]:
    line = h * (np.interp(edges,np.linspace(0,w,len(base)),base)+edge(.01))
    draw.polygon([(0,h),*zip(edges,line),(w,h)],fill=c)
    for j in rng.choice(edges,size=790,replace=False):
        top=line[j]
        l=rng.uniform(.12,1)**1.3*s*h
        if top>h+l: continue
        draw.line([j,top+4,j,top-l],fill=c,width=2)
        for height in np.arange(.05,1,.065):
            b=.12*l*height*rng.uniform(.5,1)
            z=top-l*(1-height)
            draw.polygon([(j-b,z+2),(j,z-l*.22),(j+b,z),(j,z-l*.013)],fill=c)
for j,scale in enumerate([1,.6,.64, .38]):
    t=1030+j*62
    top=234+[0,30,-72,-9][j]
    size=44*scale
    draw.line([(t-size*.6,top-size*.1),(t-size*.3,top-size*.15),(t,top),(t+size*.25,top-size*.3),(t+size*.52,top-size*.35)],fill='#244b62',width=int(3*scale+1))
canvas=canvas.resize((1320,715),Image.Resampling.LANCZOS)
canvas.save(root/'valley.webp',quality=84)

# Independent twilight scene, with the lake and a high saddle to the east.
distance=np.hypot((x-.36)*w/h,y-.36)
night=mix([38,51,118],[248,151,138],np.minimum(1,y*1.95)+n*.025)
night=mix(night,[255,200,154],np.exp(-distance*5)*1.4)
night[distance<.086]=[255,240,198]
for level,(curve,shade) in enumerate([
    ([.43,.49,.44,.55,.53,.45,.37,.41,.32,.27,.33],[154,106,148]),
    ([.42,.48,.55,.6,.56,.50,.48,.42,.48,.51,.43],[95,87,147]),
    ([.29,.45,.58,.62,.63,.67,.65,.52,.51,.45,.33],[49,56,113]),
    ([.57,.58,.61,.65,.69,.72,.68,.58,.59,.54,.40],[35,46,93]),
]):
    crest=np.interp(edges,np.linspace(0,w,len(curve)),curve)+edge(.028 if level<2 else .012)
    plane=mix(shade,[233,149,146],np.clip((y-crest)*2.8,0,.32))
    plane=mix(plane,[255,181,133],np.exp(-distance*4)*(.73-level*.19))
    night=np.where(((y-crest)>=0)[...,None],plane,night)
reflected=night[row,edges[None,:]]
water=mix([89,95,161],reflected,.70+waves*.075)
water=mix(water,[255,202,138],np.exp(-np.abs(x-.36+waves*.03)*13))
night=np.where((y>lake)[...,None],water,night)
ridge=Image.fromarray(np.uint8(np.clip(night,0,255)))
draw=ImageDraw.Draw(ridge)
for _ in range(84):
    a,b=rng.uniform(0,w),rng.uniform(0,h*.29)
    radius=rng.uniform(.8,2.2)
    draw.ellipse((a-radius,b-radius,a+radius,b+radius),fill='#ddd5ee')
for color,curve in [('#2f386d',[.59,.68,.76,.87,.93,.86,.78,.72,.70,.66,.58]),('#172442',[.68,.79,.91,1.05,1.1,1.05,.9,.86,.78,.75,.63])]:
    line=h*(np.interp(edges,np.linspace(0,w,len(curve)),curve)+edge(.017))
    draw.polygon([(0,h),*zip(edges,line),(w,h)],fill=color)
    for j in rng.choice(edges,size=440,replace=False):
        z=line[j]
        length=h*(.01+rng.uniform(0,1)**4*.15)
        if z-length>h: continue
        draw.polygon([(j-length*.12,z+8),(j,z-length),(j+length*.12,z+8)],fill=color)
ridge.resize((1320,715),Image.Resampling.LANCZOS).save(root/'ridge.webp',quality=84)
