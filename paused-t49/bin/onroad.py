"""onroad.py roads.json : metres of cycle path whose edge lies in a carriageway running alongside (angle < 30 deg), beyond .3 m."""
import json,sys,math,collections
from shapely.geometry import LineString,Point
from shapely.strtree import STRtree
W={"motorway":9,"trunk":8.5,"primary":8,"secondary":8,"tertiary":7.5,"residential":6,"unclassified":6,"living_street":5,"service":4}
S=json.load(open(sys.argv[1]))['segments']
line=lambda s:LineString([(s['p'][k]/10,s['p'][k+1]/10) for k in range(0,len(s['p']),2)])
g=lambda s:not s.get('tu') and not s.get('br') and not s.get('lv')
st=[(i,line(s),s.get('w',W.get(s['c'],0)*10)/20) for i,s in enumerate(S) if s['t']=='road' and s['c'] in W and g(s) and len(s['p'])>3]
T=STRtree([l for _,l,_ in st]);out=collections.defaultdict(lambda:[0,0,None,None]);tot=0;hist=collections.Counter()
def dr(l,d):
    a,b=l.interpolate(max(0,d-.5)),l.interpolate(min(l.length,d+.5));n=math.hypot(b.x-a.x,b.y-a.y) or 1;return (b.x-a.x)/n,(b.y-a.y)/n
for i,s in enumerate(S):
    if s['t']!='road' or s['c']!='cycleway' or not g(s) or len(s['p'])<4: continue
    l=line(s);h=s.get('w',26)/20;n=max(1,round(l.length/2))
    for k in range(n):
        d=(k+.5)*l.length/n;p=l.interpolate(d);u=dr(l,d);tot+=l.length/n;worst=0
        for j in T.query(p.buffer(12)):
            sj,m,w=st[j];e=m.distance(p)
            if e>=w+h: continue
            q=m.project(p)
            if q<=.01 or q>=m.length-.01: continue
            v=dr(m,q)
            if abs(u[0]*v[0]+u[1]*v[1])<.87: continue
            deep=w+h-e
            if deep>worst: worst=deep;who=sj
        if worst>.3:
            o=out[i];o[0]+=l.length/n;hist[min(5,int(worst))]+=l.length/n
            if worst>o[1]: o[1]=worst;o[2]=(round(p.x),round(-p.y));o[3]=who
print('paths %.0f km, on a street %.1f km'%(tot/1000,sum(o[0] for o in out.values())/1000),{k:round(v) for k,v in sorted(hist.items())})
for i,o in sorted(out.items(),key=lambda t:-t[1][0]*min(3,t[1][1]))[:45]: print(i,round(o[0]),'m deep %.1f'%o[1],o[2],S[i].get('w'),S[i].get('f'),'|',S[o[3]]['c'],S[o[3]].get('n'),S[o[3]].get('w'),S[o[3]].get('ln'),S[o[3]].get('ow'))
