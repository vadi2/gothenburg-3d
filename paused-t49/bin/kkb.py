"""kk.py x0 z0 x1 z1 [step] : along the straight line, signed distances (m, + = right of the direction in the world) to all measured edges within 14 m"""
import sys,json,math
from shapely.geometry import LineString
a=list(map(float,sys.argv[1:5]));st=float(sys.argv[5]) if len(sys.argv)>5 else 4
K=[(str(q[0])[:4],LineString([(q[2][i],-q[2][i+1]) for i in range(0,len(q[2]),2)])) for q in json.load(open('/home/user/gothenburg-3d/data-raw/kerbs.json')) if len(q[2])>=4]
B=json.load(open('/tmp/claude-0/s/646766523543/scratchpad/r9/public/data/buildings.json'))
B=B if isinstance(B,list) else next(v for v in B.values() if isinstance(v,list) and len(v)>1000)
for q in B:
    p=q.get('p') or q.get('r')
    if p and isinstance(p[0],list): p=p[0]
    if p and len(p)>5 and abs(p[0]/10-a[0])<150 and abs(-p[1]/10-a[1])<150: K.append(('HUS',LineString([(p[i]/10,-p[i+1]/10) for i in range(0,len(p),2)]+[(p[0]/10,-p[1]/10)])))
L=math.dist(a[:2],a[2:]);u=((a[2]-a[0])/L,(a[3]-a[1])/L);n=(-u[1],u[0])
d=0
while d<=L:
    x,z=a[0]+u[0]*d,a[1]+u[1]*d;r=LineString([(x-n[0]*14,z-n[1]*14),(x+n[0]*14,z+n[1]*14)]);o=[]
    for c,g in K:
        if g.intersects(r):
            q=g.intersection(r)
            for p in getattr(q,'geoms',[q]):
                p=p.representative_point();o.append((round((p.x-x)*n[0]+(p.y-z)*n[1],1),c))
    print(f'{x:.1f},{z:.1f}',sorted(o));d+=st
