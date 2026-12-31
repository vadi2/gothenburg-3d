# east path 15938: distances (m) from the kerb line to: 3072 edges, 3071 edges, house walls/collider? ; and current axis; every 20 m
import json
from shapely.geometry import LineString,Point
from shapely.strtree import STRtree
r=json.load(open("public/data/roads.json"))["segments"]
K=json.load(open("/home/user/gothenburg-3d/data-raw/kerbs.json"))
K=[(k[0],k[1],LineString(list(zip(k[2][::2],k[2][1::2])))) for k in K if len(k[2])>=4 and -960<k[2][0]<-790 and -1660<k[2][1]<-1200]
B=json.load(open("public/data/buildings.json"));print({k:(type(v).__name__,len(v)) for k,v in B.items() if hasattr(v,'__len__')})
for idx,sgn in ((15938,1),(15820,1)):
    s=r[idx];p=s["p"];l=LineString([(x/10,y/10) for x,y in (p if isinstance(p[0],list) else zip(p[::2],p[1::2]))])
    d=4
    while d<min(l.length,400):
        a=l.interpolate(d-1);b=l.interpolate(d+1);c=l.interpolate(d);q=a.distance(b);nx,ny=-(b.y-a.y)/q,(b.x-a.x)/q
        ray=LineString([(c.x-nx*9,c.y-ny*9),(c.x+nx*9,c.y+ny*9)])
        h=[]
        for t,o,g in K:
            m=g.intersection(ray)
            for z in getattr(m,"geoms",[m]):
                if not z.is_empty and z.geom_type=="Point": h.append((round(ray.project(z)-9,2),t))
        print(idx,round(d),(round(c.x),round(-c.y)),sorted(h));d+=16
