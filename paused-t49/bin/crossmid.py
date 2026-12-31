import json,sys
from shapely.geometry import LineString,Point
from shapely import STRtree
segs=json.load(open('r3/public/data/roads.json'))['segments']
P=lambda s:[(s['p'][i]/10,s['p'][i+1]/10) for i in range(0,len(s['p']),2)]
cy=[s for s in segs if s['c']=='cycleway' and not s.get('br') and not s.get('tu')]
poly=[LineString(P(s)).buffer(s.get('w',30)/20,cap_style=2) for s in cy]; T=STRtree(poly)
nodes=set(q for s in cy for q in P(s))
n=k=0; miss=[]
from shapely.ops import unary_union
for s in segs:
    if s['c'] not in('footway','path') or s.get('br') or s.get('tu') or s.get('w') and s['c']=='path': continue
    p=P(s); l=LineString(p); hit=T.query(l,predicate='intersects')
    if not len(hit): continue
    x=l.intersection(unary_union([poly[i] for i in hit]))
    for g in getattr(x,'geoms',[x]):
        if g.length<1: continue
        a,b=sorted((l.project(Point(g.coords[0])),l.project(Point(g.coords[-1]))))
        if a<.3 or b>l.length-.3: continue
        n+=1
        if any(q in nodes and a-.1<=l.project(Point(q))<=b+.1 for q in p[1:-1]): k+=1
        else: miss.append((round(g.length,1),round(g.centroid.x),round(-g.centroid.y)))
print(n,k,sorted(miss)[::-1][:15])
