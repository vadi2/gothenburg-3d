import json,sys
from shapely.geometry import LineString,Point
S='/tmp/claude-0/s/646766523543/scratchpad/'
A,B=(json.load(open(S+f+'/public/data/roads.json'))['segments'] for f in ('riders','next'))
print(len(A),len(B))
x,z,r=map(float,sys.argv[1:4]);P=Point(x*10,-z*10)
for i,(a,b) in enumerate(zip(A,B)):
    la,lb=(LineString(list(zip(s['p'][::2],s['p'][1::2]))) if len(s['p'])>3 else None for s in (a,b))
    if not la or min(la.distance(P),lb.distance(P))>r*10 or a['t']!='road' : continue
    m=max((la.distance(Point(q)) for q in lb.coords),default=0)/10
    print(i,a['c'],a.get('n'),{k:v for k,v in a.items() if k not in 'pnct'},'' if {k:v for k,v in a.items() if k!='p'}=={k:v for k,v in b.items() if k!='p'} else ('->',{k:v for k,v in b.items() if k not in 'pnct'}),'len',round(la.length/10),'moved',round(m,2))
