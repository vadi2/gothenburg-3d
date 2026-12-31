"""bands.py out.png index,...: each path as a band 12 m across, squeezed lengthwise, with a ruler. Left of travel is left."""
import sys,json; sys.path.insert(0,__file__.rsplit('/',1)[0])
import numpy as np
from PIL import Image,ImageDraw
import widths as W
W.off=np.arange(-6,6.001,.05); PX=2
seg=json.load(open("/home/user/gothenburg-3d/public/data/roads.json"))["segments"]
ids=[int(i) for i in sys.argv[2].split(',')]; H=520; w=len(W.off)*PX//2*1; cw=300; o=Image.new("RGB",(cw*6,(H+50)*((len(ids)+5)//6)),"white"); d=ImageDraw.Draw(o)
for k,i in enumerate(ids):
    a=W.strip(seg[i]); n=len(a); rows=min(H,n); e=np.linspace(0,n,65).astype(int)
    b=np.stack([np.median(a[e[j]:max(e[j]+1,e[j+1])],axis=0) for j in range(64)])
    m=b.mean(axis=(1,2),keepdims=True); b=np.clip((b-m)*1.5+125,0,255).astype(np.uint8)
    x0,y0=(k%6)*cw+20,(k//6)*(H+50)+30
    o.paste(Image.fromarray(b).resize((264,H-20),Image.BILINEAR),(x0,y0)); d.text((x0,y0-28),f"{i} f{seg[i].get('f')} {n//2} m",fill="black")
    for g in range(-6,7):
        x=x0+132+g*22
        d.line((x,y0-6,x,y0-1),fill="black"); d.line((x,y0+H-20,x,y0+H-15),fill="black"); d.text((x-4,y0-17),str(abs(g)),fill="black")
        if g in(-4,-3,-2,-1,1,2,3,4):
            for y in range(y0,y0+H-20,25): d.line((x,y,x,y+2),fill="yellow")
o.save(sys.argv[1])
