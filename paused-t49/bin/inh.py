import json
from shapely.geometry import LineString,Polygon
from shapely import STRtree
d=json.load(open('public/data/roads.json'))['segments']
H=[]
for x in json.load(open('public/data/buildings.json'))['buildings']:
  r=x['r'][0]
  if r[0]<-39700 and r[1]<-43000: H.append(Polygon(list(zip(r[::2],r[1::2]))).buffer(0))
t=STRtree(H);print(len(H))
for s in d:
  p=s['p']
  if s['t']!='road' or s.get('tu') or p[0]>-39900 or p[1]>-43400 or p[0]<-50100: continue
  l=LineString(zip(p[::2],p[1::2]));inn=sum(l.intersection(H[i]).length for i in t.query(l))/10
  if inn>.3: m=l.interpolate(.5,normalized=True);print(s['c'],s.get('sc'),s.get('n'),s.get('w'),round(l.length/10,1),'in',round(inn,1),'mid',round(m.x/10,1),round(m.y/10,1),[H[i].area//100 for i in t.query(l) if l.intersects(H[i])])
