"""kerbside.py data-raw roads.json : for each place where a cycle path overlaps the carriageway alongside, where the surveyed kerb is"""
import json,sys,math,collections
from shapely.geometry import LineString,Point
from shapely.strtree import STRtree
W={"motorway":9,"trunk":8.5,"primary":11,"secondary":10,"tertiary":8,"residential":6.5,"unclassified":6,"living_street":5,"service":4}
K=json.load(open(sys.argv[1]+'/kerbs.json'));print(collections.Counter((c,s) for c,s,_ in K).most_common(14))
KL=[(c,LineString(list(zip(g[::2],g[1::2])))) for c,_,g in K];KT=STRtree([l for _,l in KL])
S=json.load(open(sys.argv[2]))['segments']
line=lambda s:LineString([(s['p'][k]/10,s['p'][k+1]/10) for k in range(0,len(s['p']),2)])
g=lambda s:not s.get('tu') and not s.get('br') and not s.get('lv')
st=[(i,line(s),s.get('w',W.get(s['c'],0)*10)/20) for i,s in enumerate(S) if s['t']=='road' and s['c'] in W and g(s) and len(s['p'])>3]
T=STRtree([l for _,l,_ in st]);H=collections.Counter();tot=0
def dr(l,d):
    a,b=l.interpolate(max(0,d-.5)),l.interpolate(min(l.length,d+.5));n=math.hypot(b.x-a.x,b.y-a.y) or 1;return (b.x-a.x)/n,(b.y-a.y)/n
for i,s in enumerate(S):
    if s['t']!='road' or s['c']!='cycleway' or not g(s) or len(s['p'])<4: continue
    l=line(s);h=s.get('w',26)/20;n=max(1,round(l.length/2))
    for k in range(n):
        d=(k+.5)*l.length/n;p=l.interpolate(d);u=dr(l,d);best=None
        for j in T.query(p.buffer(12)):
            sj,m,w=st[j];e=m.distance(p)
            if e>=w+h-.3: continue
            q=m.project(p)
            if q<=.01 or q>=m.length-.01: continue
            v=dr(m,q)
            if abs(u[0]*v[0]+u[1]*v[1])<.87: continue
            if not best or w+h-e>best[0]: best=(w+h-e,sj,m.interpolate(q),w,e)
        if not best: continue
        L=l.length/n;tot+=L
        deep,sj,c,w,e=best
        if e<.5: H['path on street middle',S[sj]['c']]+=L;continue
        ux,uy=(p.x-c.x)/e,(p.y-c.y)/e
        ray=LineString([(c.x+ux*1.2,c.y+uy*1.2),(p.x+ux*6,p.y+uy*6)])
        hit=sorted((KL[q][1].intersection(ray).distance(c),KL[q][0]) for q in KT.query(ray,predicate='intersects'))
        kerb=[a for a,co in hit if str(co).startswith('3066')]
        if not kerb: H['no kerb',S[sj]['c']]+=L;continue
        a=kerb[0] 
        street=round(w-a,1); path=h-(e-a)
        H['street %s, path %s'%('too wide' if w-a>.3 else 'too narrow' if w-a<-.6 else 'ok','over kerb' if path>.3 else 'off by itself' if path<-.0 else 'ok')]+=L
        back=[x for x,co in hit if x>a+1.2]
        H['  back edge known' if back else '  no back edge']+=L
print(round(tot));[print(k,round(v)) for k,v in H.most_common()]
