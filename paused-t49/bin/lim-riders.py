import sys,json;sys.path.insert(0,'/tmp/claude-0/s/646766523543/scratchpad/next/pipeline')
import kerbs_by_paths as K, streets_off_paths as S, street_widths as W
from cycle_paths import Lines,line_of
import pack
segs=json.load(open('/tmp/claude-0/s/646766523543/scratchpad/riders/public/data/roads.json'))['segments']
kk=json.load(open('/home/user/gothenburg-3d/data-raw/kerbs.json'))
kl=Lines([line_of(g) for c,_,g in kk if str(c) in K.EDGES]);path=K.path_edges(segs)
lb=Lines([line_of(s["p"],.1) for s in segs if s["c"]=="layby"])
f=lambda v:'  - ' if v is None else f'{v:4.1f}'
for a in sys.argv[1:]:
    name,x,z=a.split(',');x=float(x);y=-float(z)
    from shapely.geometry import Point
    k=min((i for i,s in enumerate(segs) if s.get('n')==name and s['c'] in S.USUAL),key=lambda i:line_of(segs[i]['p'],.1).distance(Point(x,y)))
    l=line_of(segs[k]['p'],.1);h=segs[k]['w']/20;print('##',a,k,'half',h,segs[k]['c'],round(l.length))
    for m in K.marks(l):
        if abs(m[0]-x)+abs(m[1]-y)<50: print(f'({m[0]:.0f},{-m[1]:.0f}) kerb',f(kl.beside(m,1,9)),f(kl.beside(m,-1,9)),'path',f(path(m,1)),f(path(m,-1)),'layby',f(lb.beside(m,1,9)),f(lb.beside(m,-1,9)))
