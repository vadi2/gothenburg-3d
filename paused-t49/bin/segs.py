import json,sys
from shapely.geometry import LineString,Point
x,y,r=map(float,sys.argv[2:5]); d=json.load(open(sys.argv[1]))['segments']; P=Point(x,-y)
for i,s in enumerate(d):
    if len(s['p'])<4: continue
    l=LineString([(s['p'][k]/10,s['p'][k+1]/10) for k in range(0,len(s['p']),2)])
    if l.distance(P)<r: print(i,round(l.distance(P),1),round(l.length),{k:v for k,v in s.items() if k!='p'},[ (round(a),round(-b)) for a,b in (l.coords[0],l.coords[-1])])
