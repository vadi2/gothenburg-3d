import subprocess,json,sys
sys.path.insert(0,'pipeline')
from shapely.geometry import Polygon,Point
def g(r): 
    L=json.loads(subprocess.check_output(['git','show',r+':public/data/landuse.json']))['landuse']; o=[]
    for x in L:
        R=[list(zip(q[::2],q[1::2])) for q in x['r']]
        try:o.append((Polygon(R[0],R[1:]).buffer(0),x))
        except Exception: o.append((Polygon(),x))
    return o
S={r:g(r) for r in ('55ce96aa9^','origin/main','HEAD')}
for p in [(2150,-5000),(2250,-4900),(2060,-5010),(2110,-5140),(2330,-4940),(-3060,-10000),(-3045,-9965),(-3000,-9940),(-2900,-9945),(-2950,-10070)]:
    print(p)
    for r,L in S.items(): print('   ',r,[(i,x['c'],x.get('yard'),x.get('new'),round(a.area/100)) for i,(a,x) in enumerate(L) if a.covers(Point(p))])
