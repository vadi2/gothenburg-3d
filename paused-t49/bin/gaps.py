import json,math,collections,sys
from shapely import STRtree
from shapely.geometry import LineString,Point
K=111320*math.cos(math.radians(57.7072))
d=json.load(open(sys.argv[1]))['elements']
els=[w for w in d if w.get('type')=='way' and w.get('geometry')]
print(len(els),collections.Counter(w['tags'].get('highway') for w in els).most_common(12))
r=json.load(open(sys.argv[2])); r=r if isinstance(r,list) else r.get('roads') or r.get('segments')
ln=lambda p:LineString([(p[j]/10,-p[j+1]/10) for j in range(0,len(p),2)])
G=[ln(s['p']) for s in r if s['c'] in('cycleway','path','footway','pedestrian')]; T=STRtree(G)
tot=0; out=[]
for w in els:
    t=w['tags']
    if not(t.get('highway')=='cycleway' or (t.get('highway') in('path','footway') and t.get('bicycle')=='designated')): continue
    g=[((p['lon']-11.9668)*K,-(p['lat']-57.7072)*111320) for p in w['geometry']]
    l=LineString(g); 
    x0,z0,x1,z1=l.bounds
    if x1<-3973 or x0>3759 or z1<-2538 or z0>4141: continue
    n=max(1,round(l.length/2)); miss=0; at=None
    for i in range(n):
        q=l.interpolate((i+.5)*l.length/n)
        if not(-3970<q.x<3755 and -2535<q.y<4138): continue
        if len(T.query(q,'dwithin',4.0))==0: miss+=l.length/n; at=at or(round(q.x),round(q.y))
    tot+=l.length
    if miss>8: out.append((round(miss),round(l.length),at,w['id'],t.get('segregated'),t.get('tunnel') or t.get('bridge'),t.get('construction')))
out.sort(reverse=True); print('total km',round(tot/1000,1),'missing m',sum(o[0] for o in out),len(out))
for o in out[:45]: print(*o)
L=[w for w in els if any(k.startswith('cycleway') and v in('lane','track','opposite_lane') for k,v in w['tags'].items()) and w['tags'].get('highway')!='cycleway']
print('lanes',len(L)); B=[w for w in els if w['tags'].get('bicycle_road')=='yes' or w['tags'].get('cyclestreet')=='yes']; print('bike streets',len(B))
