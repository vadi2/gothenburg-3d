import json,collections
from shapely.geometry import LineString
from shapely.strtree import STRtree
W=json.load(open("/home/user/gothenburg-3d/data-raw/osm_ways.json"))
def G(g):
    P=g if isinstance(g[0],list) else list(zip(g[::2],g[1::2])); return LineString(P)
way=[(w["t"],G(w["g"])) for w in W if w["t"].get("bicycle") in("designated","yes") or w["t"].get("highway")=="cycleway"]
c=collections.Counter()
for t,l in way: c[(t.get("highway"),t.get("oneway"),t.get("oneway:bicycle"))]+=l.length/1000
print({k:round(v,1) for k,v in c.items() if k[1] or k[2]})
T=STRtree([l for _,l in way])
r=json.load(open("public/data/roads.json"))["segments"];tot=collections.Counter();out=[]
for i,s in enumerate(r):
    if s["c"]!="cycleway": continue
    p=s["p"];l=LineString([(p[k]/10,p[k+1]/10) for k in range(0,len(p),2)])
    n=max(3,int(l.length/5));v=collections.Counter()
    for q in range(n):
        d=l.length*(q+.5)/n;a=l.interpolate(d);b=l.interpolate(min(l.length,d+1));e=l.interpolate(max(0,d-1));ux,uy=b.x-e.x,b.y-e.y
        best=None
        for j in T.query(a.buffer(5)):
            t,g=way[j];
            if t.get("highway") not in("cycleway","path","footway"): continue
            m=g.project(a);x=g.interpolate(min(g.length,m+1));y=g.interpolate(max(0,m-1));vx,vy=x.x-y.x,x.y-y.y
            cs=(ux*vx+uy*vy)/((ux*ux+uy*uy)**.5*(vx*vx+vy*vy)**.5+1e-9)
            if abs(cs)<.8: continue
            dd=g.distance(a)
            if best is None or dd<best[0]: best=(dd,t,cs)
        if best:
            t=best[1];o=t.get("oneway:bicycle",t.get("oneway") if t.get("highway")=="cycleway" else None)
            v[{"yes":1,"-1":-1}.get(o,0)*(1 if best[2]>0 else -1)]+=1
    k=v.most_common(1)[0][0] if v else 0; share=v[k]/n if v else 0
    tot[(k,s.get("ow"))]+=l.length/1000
    if k and not s.get("ow"): c0=l.interpolate(.5,normalized=True);out.append((round(l.length),(round(c0.x),round(-c0.y)),k,round(share,2),s.get("w"),s.get("f"),i))
print({k:round(v,1) for k,v in tot.items()});out.sort(reverse=True);print(len(out))
for o in out[:40]: print(*o)
