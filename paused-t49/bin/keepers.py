import sys, json, pathlib, numpy as np, shapely, gzip, collections
sys.path.insert(0,'pipeline')
import level_streets as L
from shapely.geometry import LineString, Polygon
from shapely.ops import substring
data=pathlib.Path('public/data')
head,big=L.heights(data)
N=5
b=gzip.decompress((data/'terrain-fine.bin').read_bytes()); cnt,_=np.frombuffer(b,'<u4',2); a=np.cumsum(np.frombuffer(b,'<u4',cnt,8)); n=cnt*36; o=8+4*cnt
z=np.frombuffer(b,np.uint8,n,o).astype(np.int32)|np.frombuffer(b,np.uint8,n,o+n).astype(np.int32)<<8
f=np.cumsum(np.cumsum(((z>>1)^-(z&1)).reshape(cnt,6,6),1),2)/100; ix={int(c):i for i,c in enumerate(a)}
def ground(p):
    h=big(p); u=(p[:,0]-head['x0'])/16; v=(-p[:,1]-head['z0'])/16
    for i in range(len(p)):
        k=ix.get(int(v[i])*head['cols']+int(u[i]))
        if k is None: continue
        s,t=(u[i]%1)*5,(v[i]%1)*5; c,r=min(int(s),4),min(int(t),4); s-=c;t-=r; q=f[k]
        h[i]+=(q[r,c]*(1-s)+q[r,c+1]*s)*(1-t)+(q[r+1,c]*(1-s)+q[r+1,c+1]*s)*t
    return h
segs=json.loads((data/'roads.json').read_text())['segments']
P,D,W,_,K,_,_=L.streets(segs,range(len(segs))); bike=np.array([L.for_bikes(s) for s in segs])[K]
w,s,e,n=json.loads((data/'meta.json').read_text())['extent_m']
bike&=(P[:,0]>w)&(P[:,0]<e)&(P[:,1]>s)&(P[:,1]<n)
P,D,W,K=P[bike],D[bike],W[bike],K[bike]
side=np.stack([-D[:,1],D[:,0]],1)*(W-.3)[:,None]
tilt=np.abs(ground(P+side)-ground(P-side))/2/(W-.3); along=np.abs(ground(P+D)-ground(P-D))/2
keep=collections.defaultdict(list)
for q in segs:
    if (q.get('br') or q.get('tu')) and len(q['p'])>2:
        l=LineString(np.reshape(q['p'],(-1,2))/10)
        if q.get('tu'): keep['tunnel']+=L.mouths([l])
        else:
            for x in ((substring(l,0,8),substring(l,-8,l.length)) if l.length>8 else (l,)): keep['bridge'].append(x.buffer((q.get('w') or 40)/20,cap_style='flat'))
for q in json.loads((data/'water.json').read_text())['water']:
    if 'r' in q: keep['water'].append(Polygon(np.reshape(q['r'][0],(-1,2))/10,[np.reshape(r,(-1,2))/10 for r in q['r'][1:]]).buffer(0))
bad=(tilt>.12)|(along>.2); print(len(P)*3,'m; bad',bad.sum()*3)
near={k:shapely.STRtree(v).query_nearest(shapely.points(P[bad]),return_distance=True,all_matches=False)[1] for k,v in keep.items()}
lim={'bridge':3,'tunnel':12,'water':12}
why=[next((k for k in lim if near[k][i]<lim[k]),'other') for i in range(bad.sum())]
print({k:3*v for k,v in collections.Counter(why).items()})
print('other', [(int(x),int(-y),round(t,2),round(g,2)) for (x,y),t,g,k in zip(P[bad],tilt[bad],along[bad],why) if k=='other'][::12][:40])
i=np.argsort(-np.maximum(tilt,along)*bad)[:0]
