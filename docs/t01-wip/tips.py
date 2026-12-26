import sys;sys.path[:0]=['/tmp/claude-0/s/774981112403/scratchpad','/home/user/gothenburg-3d/pipeline']
from lib import *
import scipy.ndimage as ndi, collections
F=load(data/'terrain-fine.bin')
G=Ground(pathlib.Path(R+'/data-raw'),json.loads((data/'meta.json').read_text())['origin'])
def game(p): return ground(p)+ndi.map_coordinates(F,[(-p[:,1]-head['z0'])/fine,(p[:,0]-head['x0'])/fine],order=1,mode='nearest')
seg=json.loads((data/'roads.json').read_text())['segments']
deg=collections.Counter(); 
for s in seg:
    if s['t']!='road': continue
    p=np.reshape(s['p'],(-1,2))
    for q in p: deg[tuple(q)]+=1
out=[]
for s in seg:
    if s['t']!='road' or s.get('br') or s.get('tu') or s['c'] not in ls.WIDTH: continue
    p=np.reshape(s['p'],(-1,2))/10
    for a,b in ((p[0],p[1]),(p[-1],p[-2])):
        t=tuple(np.round(a*10).astype(int))
        steps=[o for o in seg if False]
        d=(a-b)/max(np.hypot(*(a-b)),.1); q=a+d*np.arange(-6,13,2)[:,None]
        out.append((a,s,deg[t],q))
Q=np.concatenate([o[3] for o in out]); sc,k=G.at(Q[:,0],Q[:,1],soft=False); sc=np.maximum(sc-2,0).reshape(-1,10); k=k.reshape(-1,10); gm=game(Q).reshape(-1,10)
stairs={tuple(q) for s in seg if s['t']=='road' and s['c']=='steps' for q in (tuple(s['p'][:2]),tuple(s['p'][-2:]))}
n=0;L=[]
for (a,s,dg,q),h,g,kk in zip(out,sc,gm,k):
    if kk.min()<.9: continue
    st=tuple(np.round(a*10).astype(int)) in stairs
    if dg>1 and not st: continue
    n+=1; e=(g-h)[3:7]
    if np.abs(e).max()>1: L.append((np.abs(e).max(),a,s.get('n'),s['c'],st,h,g))
L.sort(key=lambda t:-t[0]); print(n,'ends',len(L),'off by over 1 m')
for m,a,nm,c,st,h,g in L[:45]: print('%.1f (%d,%d) %s %s%s'%(m,a[0],-a[1],nm,c,' STAIR' if st else ''),'\n   scan',h.round(1),'\n   game',g.round(1))
