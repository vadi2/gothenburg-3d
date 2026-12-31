import sys,numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage
from matplotlib.path import Path
exec(open('netfit.py').read().split("\nP={")[0].split("import sys")[0])
src=open('netfit.py').read(); P=eval(src[src.index("\nP={")+3:src.index("\nfor k,v in P")])
W={'z_ku':(180,287,[141,51],(5.7,6.4),1.1),'z_kw':(118,333,[141,51],(5.9,6.7),1.1),'z_dr':(395,-83,[163,73],(4.6,7.6),.45)}
im=[]
for n,(ox,oz,degs,(pa,pb),w) in W.items():
    x0,z0,k,poly=P[n][:4]; I=Image.open(f'orto-g/{n}.png').convert('RGB'); a=np.asarray(I).astype(float); g=a.mean(2)
    m0=ndimage.median_filter(g[::2,::2],int(k*1.5)); d=-np.clip(g[::2,::2]-m0,-25,25); kk=k/2
    H,Wd=d.shape; zz,xx=np.mgrid[:H,:Wd]; X=x0+(xx+.5)/kk; Z=z0+(zz+.5)/kk
    m=Path(poly).contains_points(np.c_[X.ravel(),Z.ravel()]).reshape(H,Wd)&(g[::2,::2]>90); X,Z,d=X[m]-ox,Z[m]-oz,d[m]-d[m].mean()
    dr=ImageDraw.Draw(I)
    for c in degs:
        best=(-9,)
        for deg in np.arange(c-3,c+3.01,.25):
            t=np.radians(deg); u=-np.sin(t)*X+np.cos(t)*Z
            for p in np.arange(pa,pb,.05):
                nb=int(p/.1); ph=(u/p%1*nb).astype(int); s=np.bincount(ph,d,nb); cc=np.bincount(ph,None,nb); r=ndimage.uniform_filter1d(s/np.maximum(cc,1),int(w/.1)|1,mode='wrap'); j=r.argmax()
                if r[j]-r.mean()>best[0]: best=(r[j]-r.mean(),deg,p,(j+.5)*p/nb)
        print(n,'%.1f deg %.2f pitch %.2f phase %.2f'%best)
        t=np.radians(best[1]); 
        for q in range(-8,9):
            o=best[3]+q*best[2]; px,pz=ox-np.sin(t)*o,oz+np.cos(t)*o
            L=[((px+e*np.cos(t)-x0)*k,(pz+e*np.sin(t)-z0)*k) for e in(-60,60)]; dr.line(L,fill=(255,0,0),width=1)
    I.save(f'orto-g/{n}-net.png')
