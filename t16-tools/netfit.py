# fits a net of lines: for each angle the spacing and phase whose lines differ most from what lies between
import sys,numpy as np
from PIL import Image
from scipy import ndimage
from matplotlib.path import Path
def fit(png,x0,z0,k,poly,pmin,pmax,w,sign=-1,n=3):
    a=np.asarray(Image.open(png).convert('RGB')).astype(float)
    a=a[::2,::2]; k=k/2; g=a.mean(2); red=(a[...,0]-a[...,2])
    m0=ndimage.median_filter(g,int(k*3)); d=np.clip(g-m0,-25,25)*sign
    H,W=g.shape; zz,xx=np.mgrid[:H,:W]; X=x0+(xx+.5)/k; Z=z0+(zz+.5)/k
    m=Path(poly).contains_points(np.c_[X.ravel(),Z.ravel()]).reshape(H,W)&(g>90)
    X,Z,d=X[m],Z[m],d[m]; d-=d.mean(); out=[]
    for deg in np.arange(0,180,1.0):
        t=np.radians(deg); u=-np.sin(t)*X+np.cos(t)*Z
        b=np.floor((u-u.min())/.1).astype(int); s=np.bincount(b,d); c=np.bincount(b); prof=np.where(c>30,s/np.maximum(c,1),0); prof=ndimage.uniform_filter1d(prof,int(w/.1)|1); us=u.min()+.05+np.arange(len(prof))*.1
        for p in np.arange(pmin,pmax,.05):
            q=us/p*2*np.pi; nb=int(p/.15); ph=np.floor((us/p%1)*nb).astype(int); s=np.bincount(ph,prof*c,nb); cc=np.bincount(ph,c,nb); r=np.where(cc>.4*cc.mean(),s/np.maximum(cc,1),0)
            j=r.argmax(); out.append((r[j]-r.mean(),deg,p,(j+.5)*p/nb))
    out.sort(reverse=True); got=[]
    for o in out:
        if all(min(abs(o[1]-g[1]),180-abs(o[1]-g[1]))>12 for g in got): got.append(o)
        if len(got)==n: break
    for o in got: print('  score %.1f  line runs at %.0f deg (x east, z south), pitch %.2f, phase %.2f'%o)
P={'z_ku':(155,255,24,[(156,285),(208,272),(208,277),(190,287),(180,296),(160,300)],4.5,8,1.0),
'z_kw':(100,318,24,[(108,327),(124,324),(124,340),(117,340),(107,331)],5,7,1.0),
'z_dr':(365,-110,24,[(383,-86),(404,-95),(404,-70),(388,-72)],4.5,7.5,.4),
'z_ja':(-830,790,24,[(-828,815),(-812,813),(-810,820),(-828,820)],1,9,.4),
'z_op':(-225,-505,18,[(-190,-498),(-180,-500),(-172,-485),(-185,-462),(-205,-470),(-208,-478)],4,10,.3)}
for k,v in P.items():
    if len(sys.argv)<2 or k in sys.argv[1:]: print(k); fit(f'orto-g/{k}.png',*v)
