import json,subprocess,sys,math
sys.path.insert(0,'pipeline')
import whole_paths as W, path_room
from cycle_paths import line_of
from shapely import STRtree,Point
R=json.loads(subprocess.check_output(['git','show','origin/main:public/data/roads.json']))['segments']
K=json.load(open('/home/user/gothenburg-3d/data-raw/kerbs.json'))
E=[(line_of(g),str(c).startswith(W.PATH)) for c,_,g in K if str(c).startswith((W.PATH,*W.KERBS))];T=STRtree([l for l,_ in E])
P=[(2702.1,-2409)]
f='tests/fixtures/path-middles.json';t=open(f).read()
for x,z in P:
    q=Point(x,-z);s=min((s for s in R if s['c']=='cycleway' and s.get('f',0)>1),key=lambda s:line_of(s['p'],.1).distance(q))
    l=line_of(s['p'],.1);d=l.project(q);a,b=l.interpolate(max(0,d-1)),l.interpolate(min(l.length,d+1));m=a.distance(b);n=(-(b.y-a.y)/m,(b.x-a.x)/m);c=l.interpolate(d);to=W.side(s)
    e=W.edges_at((c,n),E,T,to);r=W.sides_at(e);print((x,z),[(round(v,2),o) for v,o in e],r,end=' ')
    if r in(None,'whole'):print();continue
    o=(r[0]+(r[2] if r[2] is not None else r[1]+2))/2*to;X,Z=c.x+n[0]*o,-(c.y+n[1]*o);print('->',round(X,1),round(Z,1))
    old=next(v for v in (f'[{x}, {z}]',f'[{x:.1f}, {z:.1f}]') if v in t);assert t.count(old)==1;t=t.replace(old,f'[{X:.1f}, {Z:.1f}]')

open(f,'w').write(t)
