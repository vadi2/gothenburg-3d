import sys,json
sys.path.insert(0,'pipeline')
import pyarrow.parquet as pq
from shapely import wkb
from shapely.geometry import Point
from build_city import proj_geom
R='/home/user/gothenburg-3d/data-raw/streets-'
from shapely.ops import unary_union
for f in('grimmeredsby','kavas'):
  rows=[(r,proj_geom(wkb.loads(r['geometry']))) for r in pq.read_table(R+f+'/segments.parquet').to_pylist()]
  hw=unary_union([g for r,g in rows if r.get('class') in('motorway','trunk')])
  for r,g in rows:
    fl=r.get('road_flags'); 
    if r['subtype']=='road' and g.crosses(hw): print(f,r['class'],r.get('subclass'),(r.get('names')or{}).get('primary'),[ (x['values'],x['between']) for x in fl or[]],[(x['value'],x['between']) for x in r.get('level_rules') or []],round(g.length),[tuple(map(round,c)) for c in (g.coords[0],g.coords[-1])])
  if f=='kavas':ps=[(-4106,-5138),(-4033,-4742),(-4224,-4944)]
  else: ps=[]
  for p in ps:
    r,g=min(rows,key=lambda q:q[1].distance(Point(p)));print(p,r['class'],r.get('subclass'),r.get('names'),r.get('road_flags'),r.get('level_rules'),round(g.length),[tuple(round(v,1) for v in c) for c in g.coords])
