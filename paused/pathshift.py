import json,math
from shapely.geometry import LineString,Point
d=json.load(open('public/data/roads.json'))['segments']
P=lambda s:[(s['p'][k]/10,-s['p'][k+1]/10) for k in range(0,len(s['p']),2)]
def get(a,c): return next(s for s in d if s.get('c')==c and any(math.dist(P(s)[0],q)<.06 and math.dist(P(s)[-1],r)<.06 for q,r in[a]))
m=LineString(P(get(((2044.1,-1345.7),(2325.6,-1677.8)),'motorway')))
st=get(((2310.5,-1647.2),(2339.3,-1563.4)),'residential');sl=LineString(P(st))
for ends in(((2040.5,-1316.3),(2237.7,-1580.4)),((2237.7,-1580.4),(2325.3,-1666.7))):
    s=get(ends,'cycleway');at={};w=3.9
    for p in P(s):
        q=m.interpolate(m.project(Point(p)));dd=math.dist(p,(q.x,q.y));need=5+w/2+.15-dd
        if need>.1:
            n=(p[0]+(p[0]-q.x)/dd*need,p[1]+(p[1]-q.y)/dd*need);at[p]=(round(n[0],1),round(n[1],1))
        if ends[0][0]>2200: print(p,round(need,2),'to street edge now',round(sl.distance(Point(p))-2.6-w/2,2))
    print(ends,max(math.dist(a,b) for a,b in at.items()));print('{'+', '.join(f'{a}: {b}' for a,b in at.items())+'}')
