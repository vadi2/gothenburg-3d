import json,sys
from shapely.geometry import Polygon,box
x0,z0,x1,z1=map(float,sys.argv[1:5]);b=box(x0*10,-z1*10,x1*10,-z0*10)
for i,a in enumerate(json.load(open('public/data/landuse.json'))['landuse']):
    p=a['r'][0];g=Polygon(list(zip(p[::2],p[1::2]))).buffer(0)
    if g.intersects(b): print(i,{k:v for k,v in a.items() if k!='r'},round(g.area/100),[(p[k]/10,-p[k+1]/10) for k in range(0,min(len(p),40),2)])
