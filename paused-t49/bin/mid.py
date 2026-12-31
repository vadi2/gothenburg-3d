import json,sys
from shapely.geometry import LineString,Point
P=json.load(open('tests/fixtures/path-middles.json'))['places']
for f in sys.argv[1:]:
    L=[(k,LineString([(x/10,-y/10) for x,y in zip(s['p'][::2],s['p'][1::2])])) for k,s in enumerate(json.load(open(f))['segments']) if s['c']=='cycleway']
    r=sorted(((round(min((l.distance(Point(p[:2])),k) for k,l in L)[0],2),p) for p in P),reverse=True)[:6]; print(f,r)
