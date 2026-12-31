"""kk.py x0 z0 x1 z1 [step] : along the straight line, signed distances (m, + = right of the direction in the world) to all measured edges within 14 m"""
import sys,json,math
from shapely.geometry import LineString
a=list(map(float,sys.argv[1:5]));st=float(sys.argv[5]) if len(sys.argv)>5 else 4
K=[(str(q[0])[:4],LineString([(q[2][i],-q[2][i+1]) for i in range(0,len(q[2]),2)])) for q in json.load(open('/home/user/gothenburg-3d/data-raw/kerbs.json')) if len(q[2])>=4]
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
