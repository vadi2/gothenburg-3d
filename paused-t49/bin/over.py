"""stretches where a cycle path lies more than .3 m over the carriageway beside it: over.py roads.json"""
import json,sys,collections
from shapely.geometry import LineString
from shapely import STRtree
D=json.load(open(sys.argv[1]))['segments']
W={'cycleway':30}
ST={'primary','secondary','tertiary','residential','unclassified','trunk','living_street'}
L=lambda s:LineString([(x/10,-y/10) for x,y in zip(s['p'][::2],s['p'][1::2])])
st=[(i,s,L(s)) for i,s in enumerate(D) if s['t']=='road' and s['c'] in ST and s.get('w') and not s.get('l')]
T=STRtree([l for *_,l in st]);G=collections.defaultdict(list)
for i,s in enumerate(D):
  if s['t']!='road' or s['c']!='cycleway' or s.get('l') or s.get('b'): continue
  l=L(s);h=(s.get('w') or 30)/20
  for k in range(int(l.length//2)):
    d=k*2+1;p=l.interpolate(d);a,b=l.interpolate(d-1),l.interpolate(d+1);u=(b.x-a.x,b.y-a.y)
    best=0
    for j in T.query(p.buffer(9)):
      _,t,m=st[j];e=m.project(p);q,r=m.interpolate(max(0,e-1)),m.interpolate(min(m.length,e+1));v=(r.x-q.x,r.y-q.y)
      nu=(u[0]**2+u[1]**2)**.5;nv=(v[0]**2+v[1]**2)**.5
      if not nu*nv or abs(u[0]*v[1]-u[1]*v[0])/(nu*nv)>.3: continue
      o=t['w']/20+h-m.distance(p)
      if o>best and 0.3<o: best,who=o,j
    if best: G[(i,st[who][0])].append((round(p.x),round(p.y),round(best,1)))
rows=sorted(G.items(),key=lambda g:-len(g[1]))
print('m in all',2*sum(len(v) for _,v in rows))
for (i,j),v in rows[:int(sys.argv[2]) if len(sys.argv)>2 else 45]: 
  o=sorted(x[2] for x in v);print(2*len(v),'m cyc',i,'w',D[i].get('w'),'f',D[i].get('f'),'str',j,D[j].get('n'),D[j]['w'],'over',o[len(o)//2],o[-1],v[0][:2],v[len(v)//2],v[-1][:2])
