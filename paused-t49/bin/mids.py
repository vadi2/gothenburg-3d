import json,subprocess,sys,math
sys.path.insert(0,'pipeline')
import whole_paths as W, path_room
from cycle_paths import line_of
from shapely import STRtree,Point
R=json.loads(subprocess.check_output(['git','show','HEAD:public/data/roads.json']))['segments']
K=json.load(open('/home/user/gothenburg-3d/data-raw/kerbs.json'))
E=[(line_of(g),str(c).startswith(W.PATH)) for c,_,g in K if str(c).startswith((W.PATH,*W.KERBS))];T=STRtree([l for l,_ in E])
P=[(-3071.6,-272.1),(-1425.4,2934.7),(-1296.5,-501),(-841.4,1049.9),(-738.2,-1566.1),(1791,1024),(2535.1,-1072.9)]
f='tests/fixtures/path-middles.json';t=open(f).read()
for x,z in P:
    q=Point(x,-z);s=min((s for s in R if s['c']=='cycleway' and s.get('f',0)>1),key=lambda s:line_of(s['p'],.1).distance(q))
    l=line_of(s['p'],.1);d=l.project(q);a,b=l.interpolate(max(0,d-1)),l.interpolate(min(l.length,d+1));m=a.distance(b);n=(-(b.y-a.y)/m,(b.x-a.x)/m);c=l.interpolate(d);to=W.side(s)
    e=W.edges_at((c,n),E,T,to);r=W.sides_at(e);print((x,z),[(round(v,2),o) for v,o in e],r,end=' ')
    if r in(None,'whole'):print();continue
    o=(r[0]+(r[2] if r[2] is not None else r[1]+2))/2*to;X,Z=c.x+n[0]*o,-(c.y+n[1]*o);print('->',round(X,1),round(Z,1))
    old=next(v for v in (f'[{x}, {z}]',f'[{x:.1f}, {z:.1f}]') if v in t);assert t.count(old)==1;t=t.replace(old,f'[{X:.1f}, {Z:.1f}]')
t=t.replace('and 2 m for people on foot are added (pipeline/ride_side.py).','and 2 m for people on foot are added (pipeline/ride_side.py). Seven more, corrected on 30 December, have the line between their edges and the side to walk on beyond it, up to a third edge or 2 m wide (pipeline/whole_paths.py).')
open(f,'w').write(t)
