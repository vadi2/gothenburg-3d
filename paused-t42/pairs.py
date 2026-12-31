# pairs.py names... : game left, photo right, four per sheet -> pairs_<first>.jpg
import sys
from PIL import Image
d='/tmp/claude-0/s/002049109722/scratchpad/r31';N=sys.argv[1:]
for k in range(0,len(N),4):
    L=N[k:k+4];s=Image.new('RGB',(1920,540*len(L)))
    for i,n in enumerate(L):
        for j,p in enumerate(('g','air')): s.paste(Image.open(f'{d}/{p}_{n}.jpg').convert('RGB').resize((960,540)),(j*960,i*540))
    s.save(f'{d}/pairs_{L[0]}.jpg',quality=85)
