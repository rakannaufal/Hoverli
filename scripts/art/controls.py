"""Render the six floating controls from their 3D geometry into a transparent WebP strip."""
from pathlib import Path
import json
import numpy as np
from PIL import Image

DEST = Path(__file__).resolve().parents[2] / 'public' / 'art'
TILE = 208
OCEAN, ICE, WHITE, NAVY, SKY, AZURE = range(6)
PALETTE = np.array([[31, 132, 225], [186, 225, 255], [252, 253, 255],
                    [9, 65, 143], [102, 172, 239], [53, 167, 245]], dtype='f') / 255

def axis(angle):
    radians = np.deg2rad(angle)
    return np.cos(radians), np.sin(radians)

def rotation(x, y, z):
    a, b = axis(x)
    c, d = axis(y)
    e, f = axis(z)
    return np.array([[e,-f,0],[f,e,0],[0,0,1]]) @ np.array([[c,0,d],[0,1,0],[-d,0,c]]) @ np.array([[1,0,0],[0,a,-b],[0,b,a]])

def corner(x, y):
    return np.minimum(np.maximum(x,y), 0) + np.hypot(np.maximum(0,x), np.maximum(0,y))

def rect(x, y, w, h, r):
    return corner(abs(x)-w+r, abs(y)-h+r)-r

def solid(d, z, depth, bevel):
    return corner(d+bevel, abs(z)-depth+bevel)-bevel

def polygon(x, y, points):
    side = np.ones_like(x)
    nearest = np.full_like(x, 10)
    a,b = points[-1]
    for u,v in points:
        dx,dy = u-a, v-b
        t = np.clip(((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy), 0, 1)
        nearest = np.minimum(nearest, (x-a-t*dx)**2+(y-b-t*dy)**2)
        if dy:
            side[(y>b) != (y>v)] *= np.where((x-a)<dx*(y-b)/dy, -1, 1)[(y>b) != (y>v)]
        a,b = u,v
    return side * np.sqrt(nearest)

def layers(x,y,z):
    face = rect((x-y)*.707, (x+y)*.707, .635, .635, .16)
    return [(solid(face,z-depth,.1,.065), color)
            for depth,color in ((.345,ICE),(0,AZURE),(-.345,NAVY))]

def toggle(x,y,z):
    return [(solid(rect(x,y,.885,.456,.455), z+.1, .2,.105),OCEAN),
            (solid(rect(x,y,.767,.35,.35), z-.099,.026,.022),NAVY),
            (solid(np.hypot(x-.39,y)-.343,z-.20,.135,.114), WHITE)]

def cursor(x,y,z):
    shape = polygon(x,y,[(-.545,.735),(.645,-.005),(.11,-.125),(.411,-.628),
                         (.143,-.78),(-.161,-.278),(-.49,-.69)])
    return [(solid(shape-.065,z,.15,.055),ICE),(solid(shape+.06,z-.14,.061,.037),OCEAN)]

def play(x,y,z):
    triangle = polygon(x,y,[(-.155,.295),(.30,0),(-.155,-.295)])-.078
    return [(solid(np.hypot(x,y)-.75,z,.174,.09),OCEAN),
            (solid(triangle,z-.204,.085,.055),WHITE)]

def command(x,y,z):
    x,y = abs(x),abs(y)
    loop = abs(np.hypot(x-.344,y-.344)-.145)
    stem = np.minimum(rect(x,y-.199,.345,.001,.001),rect(x-.199,y,.001,.345,.001))
    return [(solid(rect(x,y,.684,.68,.192),z+.07,.209,.085),SKY),
            (solid(rect(x,y,.602,.592,.165),z-.135,.11,.072),ICE),
            (np.hypot(np.minimum(loop,stem),z-.257)-.049,NAVY)]

def path(x,y,z):
    # A cubic easing curve with its two tangent handles and anchored endpoints.
    d = abs(y-.464*np.sin(2.4*x)) / np.hypot(1, 1.1136*np.cos(2.4*x))
    curve = np.hypot(np.maximum(0,abs(x)-.66),d)
    tangent = rect(x,y+np.where(x<0,.464,-.464),.68,.011,.01)
    endpoints = rect(abs(x)-.656,y-np.sign(x)*.464,.144,.144,.033)
    return [(np.hypot(curve,z)-.064, OCEAN),(np.hypot(tangent,z+.08)-.024,SKY),
            (np.sqrt(x*x+(abs(y)-.464)**2+(z+.08)**2)-.107,AZURE),
            (solid(endpoints,z,.112,.032),NAVY),
            (solid(endpoints+.057,z-.11,.018,.014),WHITE)]

def render(scene,angles):
    size = TILE*2
    y,x = np.mgrid[0:size,0:size].astype('f')
    rays = np.stack([(x.ravel()+.5)/size*2-1, 1-(y.ravel()+.5)/size*2, np.full(size*size,1.4,'f')])
    matrix = rotation(*angles).T.astype('f')
    # March only the remaining rays. Keep all lighting in camera space.
    def field(p, materials=False):
        distances,colors = zip(*scene(*(matrix @ p)))
        if not materials:
            return np.minimum.reduce(distances)
        return PALETTE[np.array(colors)[np.argmin(distances,axis=0)]]
    active = np.arange(size*size)
    for _ in range(90):
        distance = field(rays[:,active])
        rays[2,active] -= distance
        active = active[(distance>.0004)&(rays[2,active]>-1.45)]
        if not len(active):
            break
    mask = rays[2]>-1.45
    p = rays[:,mask]
    norm = np.stack([field(p+v)-field(p-v) for v in np.eye(3,dtype='f')[:,:,None]*.0025])
    norm /= np.maximum(np.linalg.norm(norm,axis=0),.001)
    nx,ny,nz=norm
    def light(x,y,z):
        return np.clip((nx*x+ny*y+nz*z)/np.sqrt(x*x+y*y+z*z),0,1)
    ao = np.ones(p.shape[1],dtype='f')
    for d in (.05,.12,.24,.44):
        ao -= .135*np.clip(1-field(p+norm*d)/d,0,1)
    diffuse = .62+.34*light(-.65,.85,.82)+.10*ny+.12*p[2]-.085*p[0]
    highlight = (.47*light(-.45,.58,.9)**24 + .28*light(.7,.4,.7)**36 +
                 .27*light(-.18,.76,.39)**8 + .28*(1-np.clip(nz,0,1))**3)
    base = field(p,True)*diffuse[:,None]
    tint = np.maximum(.0,-ny)*.145+np.maximum(.0,nx)*.068
    color = (base+highlight[:,None]+tint[:,None]*[.03,.34,.87])*ao[:,None]
    image = np.zeros((size*size,4),'uint8')
    image[mask,:3] = np.clip(color*255,0,255)
    image[mask,3] = 255
    return Image.fromarray(image.reshape(size,size,4)).resize((TILE,TILE), Image.Resampling.LANCZOS)

if __name__=='__main__':
    controls = [(layers,(-53,-5,-8)), (toggle,(-20,16,-18)), (cursor,(-8,-23,12)),
                (path,(-16,15,-13)),(command,(-27,-21,-13)),(play,(-14,29,12))]
    strip = Image.new('RGBA',(len(controls)*TILE,TILE))
    for i,(scene,angles) in enumerate(controls):
        strip.paste(render(scene,angles),(TILE*i,0))
    DEST.mkdir(exist_ok=True,parents=True)
    out = DEST / 'controls.webp'
    strip.save(out,quality=86,method=6)
    out.with_suffix('.webp.json').write_text(json.dumps({
        'prompt':'Original UI/UX Guide render from scripts/art/controls.py. Six orthographic controls in ice blue, ocean and navy. No reference pixels.'
    })+'\n')
    print(out.name,strip.size,out.stat().st_size)
