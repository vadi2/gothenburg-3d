import json,sys
from shapely.geometry import Point,Polygon
L=json.load(open('/home/user/gothenburg-3d/public/data/buildings.json'))
bs=L if isinstance(L,list) else L.get('items') or L.get('buildings') or list(L.values())[-1]
def ring(b):
    r=b['r'][0]; return list(zip(r[::2],r[1::2]))
for a in sys.argv[1:]:
    x,z,R=map(float,a.split(','))
    print('==',a)
    for i,b in enumerate(bs):
        r=ring(b)
        if not r or len(r)<3 or abs(r[0][0]/10-x)>120 or abs(-r[0][1]/10-z)>120: continue
        P=Polygon([(u/10,-v/10) for u,v in r]); d=P.distance(Point(x,z))
        if d<R: print(i,round(d,1),round(P.area),(round(P.centroid.x),round(P.centroid.y)),{k:v for k,v in b.items() if v is not r and k not in('r',)})
