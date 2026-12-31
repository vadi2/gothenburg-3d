# grid.py OUT STEP name:x,z,h ... : draws a metre grid with numbers on air_name.jpg, shade lifted
import sys,math
from PIL import Image,ImageDraw,ImageFilter
import numpy as np
S='/tmp/claude-0/s/002049109722/scratchpad/r31/';st=float(sys.argv[2])
for a in sys.argv[3:]:
    n,v=a.split(':');x,z,h=map(float,v.split(','));hz=h*math.tan(math.radians(30));hx=hz*16/9
    im=Image.open(S+f'air_{n}.jpg').convert('RGB');A=np.asarray(im,float);L=np.asarray(im.convert('L').filter(ImageFilter.GaussianBlur(25)),float)[...,None]
    im=Image.fromarray(np.clip(A*np.clip(105/np.maximum(L,12),1,4),0,255).astype('uint8')).resize((1920,1080),3);d=ImageDraw.Draw(im)
    X=lambda u:(u-x+hx)/(2*hx)*1920;Z=lambda w:(w-z+hz)/(2*hz)*1080
    u=math.ceil((x-hx)/st)*st
    while u<x+hx: d.line([(X(u),0),(X(u),1080)],fill=(0,255,255),width=1);d.text((X(u)+2,2),f'{u:g}',fill='yellow',stroke_width=2,stroke_fill='black');u+=st
    w=math.ceil((z-hz)/st)*st
    while w<z+hz: d.line([(0,Z(w)),(1920,Z(w))],fill=(0,255,255),width=1);d.text((2,Z(w)+2),f'{w:g}',fill='yellow',stroke_width=2,stroke_fill='black');w+=st
    im.save(sys.argv[1]+f'_{n}.jpg',quality=90)
