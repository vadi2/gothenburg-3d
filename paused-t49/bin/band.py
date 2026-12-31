import json,math
from shapely.geometry import Polygon,LineString,Point
from shapely.strtree import STRtree
R='/home/user/gothenburg-3d/public/data/'
B=json.load(open(R+'buildings.json'))['buildings']
P=[Polygon(list(zip(h['r'][0][::2],h['r'][0][1::2]))).buffer(0) for h in B];T=STRtree(P)
s=json.load(open(R+'roads.json'))['segments']
DR=[i for i,q in enumerate(s) if q['t']=='road' and q['c'] not in('cycleway','footway','path','steps','pedestrian')]
ln=lambda p:LineString(list(zip(p[::2],p[1::2])))
W={'primary':110,'secondary':100,'tertiary':80,'residential':65,'living_street':50,'service':40}
D=[ln(s[i]['p']).buffer((s[i].get('w') or W.get(s[i]['c'],60))/2,cap_style=2) for i in DR];TD=STRtree(D)
def ray(x,y,nx,ny,t,g,m=90):
    l=LineString([(x,y),(x+nx*m,y+ny*m)]);b=m;pt=Point(x,y)
    for j in t.query(l):
        if g[j].contains(pt): return 0 if g is P else -g[j].exterior.distance(pt) if g[j].geom_type=='Polygon' else 0
        d=l.intersection(g[j])
        if not d.is_empty:b=min(b,d.distance(pt))
    return b
import sys
for i in map(int,sys.argv[1:]):
    q=s[i];L=ln(q['p']);print(i,q.get('w'),q.get('f'),round(L.length/10),'m')
    n=max(2,int(L.length/ (max(L.length/16,100))))
    for k in range(n):
        d=L.length*(k+.5)/n;a=L.interpolate(d-5);b=L.interpolate(d+5);h=math.hypot(b.x-a.x,b.y-a.y);nx,ny=(b.y-a.y)/h,-(b.x-a.x)/h;c=L.interpolate(d)
        r=[ray(c.x,c.y,e*nx,e*ny,t,g) for e in(-1,1) for t,g in((T,P),(TD,D))]
        print('  %5d %5d,%5d  L wall %4.1f street %4.1f | R wall %4.1f street %4.1f'%(d/10,c.x/10,-c.y/10,*[v/10 for v in r]))
