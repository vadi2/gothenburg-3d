import sys,glob,numpy as np
from PIL import Image
for n in sys.argv[1:]:
    t=0
    for p in glob.glob(n+'/*-*.png'):
        a=np.asarray(Image.open(p).convert('L'),float); m=np.median([np.roll(a,(y,x),(0,1)) for y,x in((4,0),(-4,0),(0,4),(0,-4))],0); t+=((a<12)&(m>40)&(a<.3*m)).sum()
    print(n,'black dots in',len(glob.glob(n+'/*-*.png')),'frames:',t)
