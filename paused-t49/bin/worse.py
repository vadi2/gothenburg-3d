import json,math,sys
from shapely.geometry import LineString,Point
from shapely.strtree import STRtree
W={"motorway":9,"trunk":8.5,"primary":11,"secondary":10,"tertiary":8,"residential":6.5,"unclassified":6,"living_street":5,"service":4}
A=json.load(open(sys.argv[1]))['segments'];B=json.load(open(sys.argv[2]))['segments']
ln=lambda s:LineString([(s['p'][k]/10,s['p'][k+1]/10) for k in range(0,len(s['p']),2)])
ok=lambda s:not s.get('tu') and not s.get('br') and not s.get('lv')
st=[ln(s).buffer(s.get('w',W.get(s['c'],0)*10)/20,cap_style='flat') for s in A if s['t']=='road' and s['c'] in W and ok(s)]
T=STRtree(st);R=[];better=0
for i,(a,b) in enumerate(zip(A,B)):
    if a['t']!='road' or a['c']!='cycleway' or a['p']==b['p'] or not ok(a): continue
    la,lb=ln(a),ln(b);f=lambda l:sum(l.buffer(a.get('w',26)/20,cap_style='flat').intersection(st[j]).area for j in T.query(l.buffer(3)))
    d=f(lb)-f(la);better+=min(0,d)
    if d>5:
        p=max((Point(q) for q in lb.coords),key=la.distance);R.append((round(d),i,round(p.x),round(-p.y),round(la.distance(p),1),a.get('w'),a.get('f'),round(la.length)))
R.sort(reverse=True);print(len(R),'worse, m2:',sum(r[0] for r in R),'better',round(better));[print(*r) for r in R[:16]]
