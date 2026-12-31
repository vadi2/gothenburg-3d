import json,sys
from shapely.geometry import Polygon,Point
d=json.load(open('public/data/landuse.json'))
items=d if isinstance(d,list) else next(v for v in d.values() if isinstance(v,list))
print(type(d), list(d)[:8] if isinstance(d,dict) else '')
for a in sys.argv[1:]:
    x,z=map(float,a.split(','))
    for it in items:
        r=it.get('r')
        if not r: continue
        for ring in r[:1]:
            p=[(ring[i]/10,-ring[i+1]/10) for i in range(0,len(ring),2)]
            if len(p)>2 and Polygon(p).buffer(0).contains(Point(x,z)): print(a,{k:v for k,v in it.items() if k!='r'},round(Polygon(p).area))
