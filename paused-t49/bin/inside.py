import json
from shapely.geometry import LineString
from shapely.ops import unary_union
from shapely.strtree import STRtree
r=json.load(open("public/data/roads.json"))["segments"]
def L(s): p=s["p"];return LineString([(p[k]/10,-p[k+1]/10) for k in range(0,len(p),2)])
W={"footway":2.4,"path":1.8}
cy=[(i,s,L(s)) for i,s in enumerate(r) if s["t"]=="road" and not s.get("br") and not s.get("tu") and s["c"]=="cycleway"]
bufs=[l.buffer(s["w"]/20,cap_style="flat") if "w" in s else l.buffer(1.3) for _,s,l in cy];T=STRtree(bufs)
out=[]
for i,s in enumerate(r):
    if s["t"]!="road" or s["c"] not in("footway","path") or s.get("br") or s.get("tu") or s.get("lv") or s.get("sc")=="crosswalk": continue
    l=L(s);h=(s.get("w",0)/10 or W[s["c"]])/2
    for j in T.query(l.buffer(h)):
        k,c,cl=cy[j]
        if c.get("lv") : continue
        g=l.intersection(bufs[j].buffer(-0.2))
        for q in getattr(g,"geoms",[g]):
            if q.length>2: 
                m=q.interpolate(.5,normalized=True);ends=min(l.project(m),l.length-l.project(m))
                out.append((round(q.length,1),(round(m.x),round(m.y)),s["c"],s.get("s"),s.get("sc"),"whole" if q.length>.9*l.length else "end" if ends<q.length/2+.3 else "mid",i,k))
out.sort(reverse=True);print(len(out),sum(o[0] for o in out))
for o in out[:45]: print(*o)
