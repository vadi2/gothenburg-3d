import json,subprocess,math,shapely
from shapely.geometry import Polygon,LineString
S='/tmp/claude-0/s/646766523543/scratchpad/'
def P(t):
    o=[]
    for r in json.loads(t)['chinks']:
        if r:
            g=r[0] if isinstance(r[0],list) else r
            if len(g)>=8: o.append(Polygon([(x/10,y/10) for x,y in zip(g[::2],g[1::2])]).buffer(0))
    return o
a=P(open(S+'riders/public/data/road-asphalt.json').read());b=P(open(S+'next/public/data/road-asphalt.json').read())
B=shapely.union_all(b);g=[q for p in a for q in getattr(p.difference(B.buffer(.05)),'geoms',[p.difference(B.buffer(.05))]) if q.area>.5]
print(len(a),len(b),round(sum(p.area for p in a)),round(B.area),'gone',len(g),round(sum(p.area for p in g)))
R=[s for s in json.load(open(S+'next/public/data/roads.json'))['segments'] if s['t']=='road' and len(s['p'])>3]
C=[LineString([(x/10,y/10) for x,y in zip(s['p'][::2],s['p'][1::2])]).buffer(s.get('w',26)/20+.3) for s in R if s['c']=='cycleway']
T=shapely.STRtree(C)
k=[]
for p in g:
    inr=p.buffer(-.6)
    if inr.is_empty: continue
    e=p.exterior;near=shapely.union_all([C[i] for i in T.query(p)]);share=e.intersection(near).length/e.length
    k.append((round(inr.area,1),round(share,2),round(p.area),round(p.representative_point().x),round(-p.representative_point().y)))
print('wide over 1.2 m:',len(k));print(sorted(k,reverse=True)[:25])
