import sys,json,pathlib,gzip,numpy as np
sys.path.insert(0,'/tmp/claude-0/s/646766523543/scratchpad/next/pipeline')
from fine_change import read
from shapely.geometry import LineString,Point
from shapely import STRtree
R='/tmp/claude-0/s/646766523543/scratchpad/'
a,n=read(pathlib.Path(R+'lv-a/public/data/terrain-fine.bin'));b,_=read(pathlib.Path(R+'lv-b/public/data/terrain-fine.bin'))
raw=gzip.decompress(open(R+'next/public/data/terrain.bin','rb').read())
h=json.loads(open(R+'next/public/data/terrain.json').read()) if pathlib.Path(R+'next/public/data/terrain.json').exists() else json.load(open(R+'next/public/data/meta.json')).get('terrain')
o=json.load(open(R+'riders/public/data/roads.json'))['segments'];w=json.load(open(R+'next/public/data/roads.json'))['segments']
k=lambda s:(s['c'],tuple(s['p']),s.get('w'),s.get('f'))
O=set(map(k,o));W=set(map(k,w))
L=[LineString([(x/10,y/10) for x,y in zip(s['p'][::2],s['p'][1::2])]) for s in [s for s in o if k(s) not in W]+[s for s in w if k(s) not in O] if len(s['p'])>3]
t=STRtree(L);print(len(L),'changed ways')
z=np.zeros((n+1,n+1));out=[];big=[]
for c in set(a)|set(b):
    d=np.abs(b.get(c,z)-a.get(c,z)).max()
    if d<=3: continue
    p=Point(h['x0']+(c%h['cols']+.5)*h['cell'],-(h['z0']+(c//h['cols']+.5)*h['cell']))
    q=L[t.nearest(p)].distance(p);big.append((d,round(p.x),round(-p.y),round(q)))
    out.append((q,d,round(p.x),round(-p.y)))
q=np.array([x[0] for x in out]);print(len(out),'patches; beyond 40 m',(q>40).sum(),'100 m',(q>100).sum());print(sorted(out,reverse=True)[:12]);print(sorted(big,reverse=True)[:20])
print('---');np.set_printoptions(linewidth=200)
for X,Z in [(3416,1272),(-1896,3048),(-1352,1016),(-1768,1400),(888,2024),(-792,2264)]:
    c=int((Z-h['z0'])//h['cell'])*h['cols']+int((X-h['x0'])//h['cell'])
    print(X,Z);print(np.hstack([a.get(c,z),b.get(c,z)]))
    p=Point(X,-Z)
    for i in t.query(p.buffer(25),predicate='intersects')[:8]:
        s=([s for s in o if k(s) not in W]+[s for s in w if k(s) not in O]);s=[s for s in s if len(s['p'])>3][i];print('  ',s['c'],s.get('n'),s.get('w'),round(L[i].length),round(L[i].distance(p)),[(round(x,1),round(-y,1)) for x,y in L[i].coords if abs(x-X)+abs(-y-Z)<60][:6])
