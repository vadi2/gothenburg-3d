# cross-section of Linnegatan east & west paths: distance from measured kerb to path axis, edges, trees and furniture
import json,sys
from shapely.geometry import LineString,Point,shape
from shapely.strtree import STRtree
r=json.load(open("public/data/roads.json"))["segments"]
K=json.load(open("/home/user/gothenburg-3d/data-raw/kerbs.json"))
print(type(K),(list(K)[:5] if isinstance(K,dict) else str(K[0])[:300]))
L=lambda p:LineString(p if isinstance(p[0],list) else list(zip(p[::2],p[1::2])))
paths=[]
for i,s in enumerate(r):
    if s["t"]=="road" and s["c"]=="cycleway" and s.get("s")==7:
        l=L(s["p"]);x,y=l.centroid.x/10,-l.centroid.y/10
        if -930<x<-800 and 1200<y<1640: paths.append((i,s,l));print(i,s["w"],s["f"],round(l.length/10),[(round(a/10,1),round(-b/10,1)) for a,b in (l.coords[0],l.coords[-1])])
trees=json.load(open("public/data/trees.json"))["trees"];furn=json.load(open("public/data/furniture.json"))["points"]
for i,s,l in paths:
    out=[]
    for name,d in list(trees.items())+list(furn.items()):
        if not isinstance(d,list) or not d or isinstance(d[0],(list,dict)): continue
        for x,y in zip(d[::2],d[1::2]):
            q=Point(x,y);a=l.project(q)
            if l.distance(q)<45 and 0<a<l.length:
                c=l.interpolate(a);e=l.interpolate(min(a+5,l.length));b=l.interpolate(max(0,a-5))
                side=(e.x-b.x)*(y-c.y)-(e.y-b.y)*(x-c.x)
                out.append((round(-c.y/10),name,round((1 if side>0 else -1)*l.distance(q)/10,2)))
    print(i,sorted(out))
