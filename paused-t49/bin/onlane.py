"""Cycle paths that lie on the carriageway: no kerb between them and the middle of the street beside them, and a kerb beyond them."""
import sys,json,pathlib,collections
sys.path.insert(0,'/tmp/claude-0/s/646766523543/scratchpad/r9/pipeline')
import kerbs_by_paths, path_room
from cycle_paths import Lines,line_of
from shapely import STRtree
from shapely.geometry import LineString,Point
S='/tmp/claude-0/s/646766523543/scratchpad/r9/'
segs=json.load(open(S+'public/data/roads.json'))['segments']
kr=json.load(open('/home/user/gothenburg-3d/data-raw/kerbs.json'))
K=[line_of(g) for c,_,g in kr if str(c)[:4] in('3066','3067','3071','3072')]
T=STRtree(K)
R=[(k,s,line_of(s['p'],0.1)) for k,s in enumerate(segs) if s['t']=='road' and s['c'] in('primary','secondary','tertiary','residential','unclassified','living_street') and not s.get('tu')]
RT=STRtree([r[2] for r in R])
out=[]
for k,s in enumerate(segs):
    if s['t']!='road' or s['c']!='cycleway' or s.get('tu') or s.get('b'): continue
    l=line_of(s['p'],0.1); w=s.get('w',24)/20; run=[];n=0
    for i in range(int(l.length//2)+1):
        d=i*2.0;p=l.interpolate(d);a,b=l.interpolate(max(0,d-1)),l.interpolate(min(l.length,d+1));L=a.distance(b)
        if L<.5: continue
        ux,uy=(b.x-a.x)/L,(b.y-a.y)/L; n+=1; best=None
        for sg in(1,-1):
            ray=LineString([(p.x,p.y),(p.x-uy*sg*9,p.y+ux*sg*9)])
            for j in RT.query(ray,predicate='intersects'):
                q=ray.intersection(R[j][2])
                if q.is_empty: continue
                q=q.representative_point()
                m=R[j][2];t=m.project(q);c,e=m.interpolate(max(0,t-1)),m.interpolate(min(m.length,t+1));M=c.distance(e)
                if M<.5 or abs((e.x-c.x)*ux+(e.y-c.y)*uy)/M<.92: continue
                D=p.distance(q)
                if best is None or D<best[0]: best=(D,sg,j)
        if not best: continue
        D,sg,j=best
        inner=LineString([(p.x-uy*sg*0,p.y+ux*sg*0),(p.x-uy*sg*D,p.y+ux*sg*D)])
        outer=LineString([(p.x,p.y),(p.x+uy*sg*(w+2.5),p.y-ux*sg*(w+2.5))])
        if len(T.query(inner,predicate='intersects'))==0:
            hits=[p.distance(K[z].intersection(outer)) for z in T.query(outer,predicate='intersects') ]
            if hits: run.append((d,round(p.x),round(-p.y),round(min(hits),1),round(D,1),R[j][1].get('n')))
    if len(run)>=8 and len(run)>.4*n: out.append((len(run)*2,round(l.length),k,s.get('w'),s.get('ow'),s.get('f'),collections.Counter(r[5] for r in run).most_common(1)[0][0],run[len(run)//4][1:5],run[3*len(run)//4][1:5]))
out.sort(reverse=True)
for o in out: print(*o)
print(len(out),sum(o[0] for o in out))
