import sys,glob,numpy as np
from PIL import Image
def load(n,size=None):
    r=[]
    for p in sorted(glob.glob(f'{n}/*-*.png'))[-12:]:
        i=Image.open(p).convert('L'); r.append(np.asarray(i.resize(size,3) if size else i,float))
    return np.array(r)
for a in sys.argv[1:]:
    n,*s=a.split(':'); f=load(n,tuple(map(int,s[0].split('x'))) if s else None)
    d=np.abs(2*f[1:-1]-f[:-2]-f[2:])/2; g=f.mean(0); lap=np.abs(4*g[1:-1,1:-1]-g[:-2,1:-1]-g[2:,1:-1]-g[1:-1,:-2]-g[1:-1,2:]).mean()
    print(a,f.shape,'flicker mean %.2f p99 %.1f  >20: %.2f%%  sharp %.2f  bright %.1f'%(d.mean(),np.percentile(d,99),(d>20).mean()*100,lap,f.mean()))
