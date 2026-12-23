"""Photographed skies for src/features/sky-photo.js, from Poly Haven's panoramas (CC0).

    python3 pipeline/build_skies.py data-raw/skies public

First download the five panoramas named below, 4k .hdr, from https://polyhaven.com/a/<name>_puresky to data-raw/skies as
<name>_puresky.hdr. Keeps the upper half, turns the sun to the middle, tones it to a finished screen picture and prints the
sun's height (goes into sky-photo.js) and the colours of the horizon (go into sky-model.js). sheet.jpg shows them all.
"""
import os,sys
from PIL import Image, ImageDraw
import numpy as np


def read(p):
    """A Radiance .hdr file as an array of light, height x width x 3."""
    b=open(p,'rb').read(); i=b.index(b'\n\n')+2; j=b.index(b'\n',i); s=b[i:j].split(); assert s[0]==b'-Y'; h,w=int(s[1]),int(s[3]); p=j+1
    a=np.frombuffer(b,np.uint8); out=np.empty((h,w,4),np.uint8)
    for y in range(h):
        assert a[p]==2 and a[p+1]==2; p+=4
        for c in range(4):
            x=0; row=out[y,:,c]
            while x<w:
                n=int(a[p])
                if n>128: n-=128; row[x:x+n]=a[p+1]; p+=2
                else: row[x:x+n]=a[p+1:p+1+n]; p+=1+n
                x+=n
    e=out[...,3:].astype(np.float32)
    return out[...,:3].astype(np.float32)*np.exp2(e-136)


#        file, mid grey, saturation, colour balance
S={'day':('kloofendal_48d_partly_cloudy',.29,.78,(.93,1.07,.95)),'evening':('table_mountain_1',.25,.72,(1.01,1.06,.92)),
   'low':('kloppenheim_06',.23,.85,(1.03,1.0,.97)),'dusk':('belfast_sunset',.19,.85,(1.0,1.0,.98)),'rain':('mud_road',.30,.6,(.97,1.0,1.02))}
src,out=sys.argv[1:3]; info={}; sheet=Image.new('RGB',(1024,len(S)*272))
for i,(k,(f,mid,sat,wb)) in enumerate(S.items()):
    a=read(f'{src}/{f}_puresky.hdr'); h,w,_=a.shape; lw=np.array([.2126,.7152,.0722],np.float32)
    t=a[:h//2]; L=t@lw; y,x=np.unravel_index(L.argmax(),L.shape); el=90-(y+.5)/h*180
    if k!='rain': t=np.roll(t,w//2-x,1)
    t=t*(np.array(wb,np.float32)*mid/np.median(L)); L=(t@lw)[...,None]; t=np.maximum(L+(t-L)*sat,0)
    t=t*(2.51*t+.03)/(t*(2.43*t+.59)+.14); g=np.clip(t,0,1)**(1/2.2)
    im=Image.fromarray((g*255+.5).astype('uint8'))
    im.save(f'{out}/cinematic/sky/{k}.webp',quality=92,method=6); im.resize((2048,512),Image.LANCZOS).save(f'{out}/sky/{k}.webp',quality=88,method=6)
    o=i*272; sheet.paste(im.resize((1024,256)),(0,o)); ImageDraw.Draw(sheet).text((4,o+258),k,fill='white')
    # fit low = mix(horizon, glow, .85*glowI*toSun^3) at 2..6 degrees
    band=g[int(h//2*(1-6/90)):int(h//2*(1-2/90))].mean(0); ang=(np.arange(w)+.5)/w*2*np.pi-np.pi; b=np.maximum(np.cos(ang),0)**3
    A=np.stack([1-b,b],1); c,*_=np.linalg.lstsq(A,band,rcond=None); hx=lambda v:'#'+''.join('%02x'%int(np.clip(q,0,1)*255+.5) for q in v)
    zen=g[:h//2*4//10].mean((0,1)); info[k]=dict(sun=round(float(el),1),horizon=hx(c[0]),full_glow=hx(c[1]),zenith=hx(zen),mean=round(float((g@lw).mean()),3))
    print(k,info[k],[os.path.getsize(f'{out}/{d}/{k}.webp') // 1024 for d in ('cinematic/sky', 'sky')],'KB')
sheet.save(src+'/sheet.jpg',quality=88)
