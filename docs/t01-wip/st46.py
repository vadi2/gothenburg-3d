import sys;sys.path[:0]=['/tmp/claude-0/s/774981112403/scratchpad','/home/user/gothenburg-3d/pipeline']
from lib import *
import scipy.ndimage as ndi, shapely
from shapely.geometry import LineString
S='/tmp/claude-0/s/774981112403/scratchpad'
A,B=load(S+'/before46.bin'),load(data/'terrain-fine.bin')
G=Ground(pathlib.Path(R+'/data-raw'),json.loads((data/'meta.json').read_text())['origin'])
gm=lambda F,p: ground(p)+ndi.map_coordinates(F,[(-p[:,1]-head['z0'])/fine,(p[:,0]-head['x0'])/fine],order=1,mode='nearest')
seg=json.loads((data/'roads.json').read_text())['segments']
W=[[],[]];res=[]
for s in seg:
    if s['t']=='road' and s['c']=='steps' and not s.get('br') and not s.get('tu'):
        l=LineString(np.reshape(s['p'],(-1,2))/10); p=shapely.get_coordinates(shapely.line_interpolate_point(l,np.arange(0,l.length+.5)))
        if len(p)<3: continue
        a,b=gm(A,p),gm(B,p); sl=[np.abs(y[2:]-y[:-2]).max()/2 for y in (a,b)]; res.append((sl[1]-sl[0],sl,p[0],l.length))
        if abs(p[0][0]-410)<30 and abs(-p[0][1]-2150)<30:
            h,k=G.at(p[:,0],p[:,1],soft=False); print(p[0].round(),'scan',(h-2).round(1)[::2],'\nbefore',a.round(1)[::2],'\nnow',b.round(1)[::2],sl)
r=np.array([x[1] for x in res]); print('steeper than .9:',(r>.9).sum(0),'>.7',(r>.7).sum(0))
res.sort(key=lambda t:-t[0]); print([(round(x[0],2),np.round(x[1],2).tolist(),x[2].round().tolist()) for x in res[:6]])
# streets & paths: their own surface against the scan
for kind,ok in (('streets',lambda s:s['c'] in ls.WIDTH),('cycle',ls.for_bikes)):
    P=[]
    for s in seg:
        if s['t']=='road' and not s.get('br') and not s.get('tu') and ok(s):
            l=LineString(np.reshape(s['p'],(-1,2))/10); P.append(shapely.get_coordinates(shapely.line_interpolate_point(l,np.arange(0,l.length,3))))
    P=np.concatenate(P);h,k=G.at(P[:,0],P[:,1],soft=False);h=np.maximum(h-2,0);o=k>.9
    a,b=np.abs(gm(A,P)-h)[o],np.abs(gm(B,P)-h)[o]; print(kind,'off >.5 km',(a>.5).sum()*.003,(b>.5).sum()*.003,'nearer',(a-b>.5).sum()*3,'further',(b-a>.5).sum()*3, P[o][b-a>.5][:12].round().tolist())
print('=====')
for x,z in ((-2900,460),(-911,1502),(-1637,4005),(-2300,972),(-1522,956)):
    print('##',x,z)
    for s in seg:
        if s['t'] not in('road','rail'): continue
        p=np.reshape(s['p'],(-1,2))/10
        d=np.hypot(p[:,0]-x,p[:,1]+z)
        if LineString(p).distance(shapely.Point(x,-z))<14:
            q=p[[0,-1]]; print(s['t'],s.get('c'),s.get('n'),'w',s.get('w'),'br' if s.get('br') else '','tu' if s.get('tu') else '',[tuple(int(v) for v in (a,-b)) for a,b in q])
    o=np.arange(-12,13,4);X,Z=np.meshgrid(x+o,z+o);q=np.stack([X.ravel(),-Z.ravel()],1)
    h,k=G.at(q[:,0],q[:,1],soft=False)
    for r in range(7): print('  '.join(' '.join('%5.1f'%v for v in f.reshape(7,7)[r]) for f in (h-2,gm(A,q),gm(B,q))))
