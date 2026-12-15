"""Generate the static ocean from a directional wave spectrum. No reference pixels."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

DEST = Path(__file__).resolve().parents[2] / 'references/archive'
DEST.mkdir(exist_ok=True,parents=True)
rng = np.random.default_rng(47232)
size = 2048
pixel = np.float32
k = np.fft.fftfreq(size).astype(pixel)
kx, ky = k[None, :], k[:, None]
k2 = kx * kx + ky * ky + 1.e-12
radius = np.sqrt(k2)
power = (.14 + (.34*kx+.94*ky)**2 / k2)**1.45
wind = np.exp(-(.0036/radius)**2)
swells = 1.0 + 0.85*np.exp(-((radius-.014)/.004)**2)
amp = np.sqrt(power * wind * swells) * np.exp(-(radius/.255)**2) / k2**1.065
spectrum = (rng.normal(size=k2.shape)+1j*rng.normal(size=k2.shape))*amp
surface = np.fft.ifft2(spectrum).real
height = (surface * (.112 / np.gradient(surface,axis=0).std())).astype(pixel)
ny,nx = np.gradient(height)
def texture(field,u,v):
    i = np.floor(u).astype(np.int32)
    j = np.floor(v).astype(np.int32)
    fx,fy = u-i,v-j
    return ((1-fy)*((1-fx)*field[j%size,i%size] + fx*field[j%size,(i+1)%size])
        + fy*((1-fx)*field[(j+1)%size,i%size]+fx*field[(j+1)%size,(i+1)%size]))
def sat(x):
    return np.clip(x,0,1)
def smooth(x):
    x = sat(x)
    return x*x*(3-2*x)
def mix(a,b,f):
    return a+(b-a)*f[...,None]
def render():
    w,h=3600,1692
    base = np.zeros((h,w,3),np.uint8)
    for j in range(0,h,50):
        x = (np.arange(w,dtype=pixel)[None,:]-w/2)/w
        y = np.arange(j,min(j+50,h),dtype=pixel)[:,None]/h
        d = .13 + y*.50
        # Intersect successive approximations of the displaced plane.
        vz = 1.15*x
        length = np.sqrt(1+d*d+vz*vz)
        dz = 0
        for _ in range(4):
            v = (680-dz)/d
            u = v*vz
            dz = .6 * dz+.4 * texture(height,u,v)
        slope_x = texture(nx,u,v)
        slope_z = texture(ny,u,v)
        shade = sat((d+slope_z+slope_x*vz)/(length*np.sqrt(1+slope_x**2+slope_z**2)))
        r = (2*shade/np.sqrt(1+slope_x**2+slope_z**2))
        up = sat(r-d/length)
        # Fresnel reflection of the sky, depth tint, sun ribbon and whitecaps.
        sky = mix(np.array([238,248,255]), np.array([102,161,211]), smooth(up*1.6)**.6)
        fresnel = .09 + .91*(1-shade)**4
        deep = mix(np.array([29,99,155]),np.array([97,161,202]),smooth(.45+dz*.12-slope_z))
        rgb = mix(deep,sky,fresnel)
        foam = smooth((dz-3.15)*.9) * smooth((-slope_z-.03)*5)
        light = np.exp(-((slope_x-.36*vz-.14)**2+(slope_z+.03+.19*d)**2)*1300)
        glint = np.exp(-((slope_x-.32*vz-.13)**2+(slope_z+.08)**2)*120)
        rgb += (light*150+glint*17+foam*88)[...,None]
        rgb = mix(np.array([255,255,255]),rgb, .045+.82*smooth((y+.02)*1.05)**.85)
        base[j:j+50] = np.uint8(np.clip(rgb,0,255))
    return Image.fromarray(base)
scene=render()
for width in (1600,800):
    im=scene.resize((width,round(width*.47)),Image.Resampling.LANCZOS)
    im=im.filter(ImageFilter.UnsharpMask(1,60,3))
    for q in range(68,21,-2):
        file=DEST/f'sea-{width}.avif'
        im.save(file, quality=q, speed=7,subsampling='4:2:0')
        if file.stat().st_size <= (48100 if width==1600 else 22800):
            break
    print(file, q, file.stat().st_size)
