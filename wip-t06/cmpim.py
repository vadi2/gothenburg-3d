import sys
from PIL import Image, ImageChops
import numpy as np,glob
a,b,q=sys.argv[1:4]
for f in sorted(glob.glob(f'pm/*-{q}-{a}.png')):
    g=f.replace(f'-{a}.png',f'-{b}.png')
    try: x,y=[np.asarray(Image.open(p).convert('RGB')).astype(int) for p in (f,g)]
    except FileNotFoundError: continue
    d=abs(x-y).max(2); print(f,'>8:',round((d>8).mean()*100,2),'% >40:',round((d>40).mean()*100,2),'% mean',round(d.mean(),2))
    n=x.shape[0]; Image.fromarray(np.concatenate([x,y],1).astype('uint8')).save(f'pm/pair-{f.split("/")[1]}')
