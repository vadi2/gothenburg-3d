"""Keep of the new landuse.json only what changed inside the boxes (metres x0 z0 x1 z1 ...); the rest as on main."""
import json,subprocess,sys
sys.path.insert(0,'pipeline'); import pack
from shapely.geometry import Polygon,box
from shapely.ops import unary_union
f=list(map(float,sys.argv[1:])); area=unary_union([box(a*10,-d*10,c*10,-b*10) for a,b,c,d in zip(*[iter(f)]*4)])
main=json.loads(subprocess.run(['git','show','origin/main:public/data/landuse.json'],capture_output=True,text=True).stdout); new=json.load(open('public/data/landuse.json'))
g=lambda a:Polygon(list(zip(a['r'][0][::2],a['r'][0][1::2])),[list(zip(h[::2],h[1::2])) for h in a['r'][1:]]).buffer(0)
key=lambda a:json.dumps(a,sort_keys=True)
M={key(a) for a in main['landuse']};N={key(a) for a in new['landuse']}
inside=lambda a:g(a).intersects(area)
newin=[a for a in new['landuse'] if key(a) not in M and inside(a)]
out=[a for a in main['landuse'] if key(a) in N or not inside(a)]
out+=newin; main['landuse']=out
pack.write_layer('public/data/landuse.json',main); print(len(newin),'pieces in')
