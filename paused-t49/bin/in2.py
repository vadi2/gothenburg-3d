import json,math,sys
from shapely.geometry import Polygon,LineString
from shapely.strtree import STRtree
R='/home/user/gothenburg-3d/public/data/'
b=json.load(open(R+'buildings.json')); B=b if isinstance(b,list) else b.get('buildings') or b.get('items') or next(v for v in b.values() if isinstance(v,list))
P=[];K=[]
for i,h in enumerate(B):
    p=h.get('r')
    if not p: continue
    if isinstance(p[0],list): p=p[0]
    try:
        q=Polygon([(p[k]/10,p[k+1]/10) for k in range(0,len(p)-1,2)]).buffer(0)
    except Exception: continue
    if q.area>4: P.append(q);K.append(i)
T=STRtree(P); s=json.load(open(R+'roads.json'))['segments']; out=[];tot=0
for i,q in enumerate(s):
    if q['c']!='cycleway': continue
    L=LineString([(q['p'][k]/10,q['p'][k+1]/10) for k in range(0,len(q['p']),2)])
    w=q.get('w',30)/20
    for j in T.query(L.buffer(w)):
        c=L.intersection(P[j].buffer(w-.3)).length
        m=L.intersection(P[j]).length
        if c>3: out.append((round(c),round(m),i,q.get('w'),q.get('f'),K[j],{k:v for k,v in B[K[j]].items() if k not in ('r',)and not isinstance(v,(list,dict))},[round(v) for v in L.interpolate(.5,True).coords[0]]))
out.sort(key=lambda o:-o[0]); print(len(out),sum(o[0] for o in out),sum(o[1] for o in out))
for o in [o for o in out if o[1]>2]: print(*o)
