import json,sys
from shapely.geometry import LineString,Point
D=sys.argv[1]+'/public/data/';ids=[int(i) for i in sys.argv[2:]]
R=json.load(open(D+'roads.json'))['segments'];F=json.load(open(D+'furniture.json'))['points'];T=json.load(open(D+'trees.json'))['trees']
for i in ids:
  s=R[i];l=LineString([(s['p'][k]/10,s['p'][k+1]/10) for k in range(0,len(s['p']),2)]);h=s['w']/20
  for src in(F,T):
    for n,q in src.items():
      if not q or not isinstance(q[0],(int,float)): print('skip',n,str(q)[:80]) if i==ids[0] else 0; continue
      st=2
      for k in range(0,len(q)-1,st):
        x,y=q[k]/10,q[k+1]/10;p=Point(x,y);d=l.distance(p)
        if d<h+1.2:
          a=l.project(p);e=l.interpolate(a);r=l.interpolate(min(a+.5,l.length))
          if r.equals(e): continue
          c=(r.x-e.x)*(y-e.y)-(r.y-e.y)*(x-e.x)
          print(i,n,round(x,1),round(-y,1),'left' if c>0 else 'right',round(d,2),'IN' if d<h else '')
