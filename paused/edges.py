# edges.py out.jpg halfm x,z ... : photo with the edges of every road as wide as it is; carriageways cyan, others by class; label
import sys,math,io,json,urllib.request
from PIL import Image,ImageDraw
from shapely.geometry import LineString
sys.path.insert(0,'pipeline')
import road_widths as R
LON=111320*math.cos(math.radians(57.7072));H=float(sys.argv[2]);W=700;ims=[]
S=json.load(open('public/data/roads.json'))['segments'];U={'motorway':9,'trunk':8.5,'primary':11,'secondary':10,'tertiary':8,'residential':6.5,'service':4,'cycleway':2.6}
for a in sys.argv[3:]:
  x,z=map(float,a.split(','));b=[11.9668+(x-H)/LON,57.7072+(-z-H)/111320,11.9668+(x+H)/LON,57.7072+(-z+H)/111320]
  u=f"https://opengeodata.goteborg.se/services/ortofoto/wms/v1?service=WMS&version=1.3.0&request=GetMap&layers=orto_2025&styles=&crs=CRS:84&format=image/png&width={W}&height={W}&bbox="+",".join(map(str,b))
  m=Image.open(io.BytesIO(urllib.request.urlopen(u,timeout=60).read())).convert('RGB');d=ImageDraw.Draw(m)
  f=lambda X,Z:((X-x+H)/(2*H)*W,(Z-z+H)/(2*H)*W)
  for s in S:
    P=[(s['p'][k]/10,-s['p'][k+1]/10) for k in range(0,len(s['p']),2)]
    if s['t']!='road' or s.get('tu') or s['c'] in('footway','path','steps') or not(min(p[0] for p in P)<x+H and max(p[0] for p in P)>x-H and min(p[1] for p in P)<z+H and max(p[1] for p in P)>z-H): continue
    big=s['c'] in('motorway','trunk');c='#00ffff' if big and s.get('sc')!='link' else '#ff50ff' if s.get('sc')=='link' else '#40ff40' if s['c']=='cycleway' else '#ffff00'
    w=s.get('w',U.get(s['c'],5)*10)/20
    for o in(w,-w):
      l=LineString(P).offset_curve(o)
      for g in getattr(l,'geoms',[l]):
        if len(g.coords)>1:d.line([f(*p) for p in g.coords],fill=c,width=2)
    d.line([f(*p) for p in P],fill='#ff3030',width=1)
  d.text((5,5),a,fill='red');ims.append(m)
c=min(3,len(ims));o=Image.new('RGB',(W*c,W*((len(ims)+c-1)//c)))
for i,m in enumerate(ims):o.paste(m,(W*(i%c),W*(i//c)))
o.save(sys.argv[1],quality=85)
