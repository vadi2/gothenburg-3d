import json,subprocess
from shapely.geometry import Polygon,Point
from collections import defaultdict
def load(t):
    d=defaultdict(list)
    for a in json.loads(t)['landuse']:
        r=[list(zip(x[::2],x[1::2])) for x in a['r']]
        d[a['c'],a.get('yard')].append(Polygon(r[0],r[1:]).buffer(0))
    return d
from shapely.ops import unary_union
o=load(subprocess.run(['git','show','origin/main:public/data/landuse.json'],capture_output=True,text=True).stdout); n=load(open('public/data/landuse.json').read())
for k in set(o)|set(n):
    a=[p for p in o[k] if p not in n[k]]; b=[p for p in n[k] if p not in o[k]]
    if a or b:
        D=unary_union(a).symmetric_difference(unary_union(b)).buffer(-1)
        for g in getattr(D,'geoms',[D]):
            if not g.is_empty and g.area>200: c=g.centroid; print(k,round(c.x/10),round(-c.y/10),round(g.area/100,1))
