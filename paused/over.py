import json
from shapely.geometry import LineString
from shapely import STRtree
B='/tmp/claude-0/s/310342510525/scratchpad/';import sys
D=dict(primary=11,secondary=10,tertiary=8,residential=6.5,unclassified=6,living_street=5,service=4,cycleway=2.6,pedestrian=5)
def run(p):
  S=[s for s in json.load(open(p))['segments'] if s['t']=='road' and s['c'] in {*D,'motorway','trunk'} and not s.get('tu') and len(s['p'])>3]
  L=[LineString([(x/10,y/10) for x,y in zip(s['p'][::2],s['p'][1::2])]) for s in S]
  G=[l.buffer((s.get('w') or 10*D[s['c']])/20-.15) for l,s in zip(L,S)]
  big=[i for i,s in enumerate(S) if s['c'] in('motorway','trunk') and s.get('sc')!='link'];T=STRtree([G[i] for i in big]);out={}
  E=lambda s:{tuple(s['p'][:2]),tuple(s['p'][-2:])}
  for i,s in enumerate(S):
    if i in set() or (s['c'] in('motorway','trunk') and s.get('sc')!='link'):continue
    for j in T.query(G[i]):
      o=S[big[j]]
      if o.get('lv',0)!=s.get('lv',0) or E(o)&E(s):continue
      g=G[i].intersection(T.geometries[j])
      if g.area>1:
        c=g.representative_point();k=(s['c'],s.get('sc'),round(c.x/60),round(-c.y/60));a=out.setdefault(k,[0,0,0,0]);a[0]+=g.area;a[1]=max(a[1],2*g.area/g.length);a[2:]=round(c.x),round(-c.y)
  return out
a,b=run(B+'m0/public/data/roads.json'),run(sys.argv[1])
print(round(sum(v[0] for v in a.values())),round(sum(v[0] for v in b.values())))
for k,v in sorted(b.items(),key=lambda k:a.get(k[0],[0])[0]-k[1][0])[:22]:print(k[:2],v[2:],'area %d was %d, width %.1f'%(v[0],a.get(k,[0])[0],v[1]))
