# strips.py out.jpg everym [x0,z0,x1,z1] : photo turned so that the road runs up; yellow = edges of old, cyan = edges of new, red = middle new
import sys,json,math,io,urllib.request
from PIL import Image,ImageDraw
R='/tmp/claude-0/s/310342510525/scratchpad/';sys.path.insert(0,'pipeline')
import highway_lanes as H
LON=111320*math.cos(math.radians(57.7072))
def load(p):return json.load(open(p))['segments']
old=H.carriageways(load(R+'m0/public/data/roads.json'));N=load('public/data/roads.json');new=H.carriageways(N)
from shapely import STRtree
from shapely.geometry import LineString
from collections import Counter
box=list(map(float,sys.argv[3].split(','))) if len(sys.argv)>3 else None
ims=[]
done=[]
def photo(x,z,h=45,W=600):
  b=[11.9668+(x-h)/LON,57.7072+(-z-h)/111320,11.9668+(x+h)/LON,57.7072+(-z+h)/111320]
  u=f"https://opengeodata.goteborg.se/services/ortofoto/wms/v1?service=WMS&version=1.3.0&request=GetMap&layers=orto_2025&styles=&crs=CRS:84&format=image/jpeg&width={W}&height={W}&bbox="+",".join(map(str,b))
  return Image.open(io.BytesIO(urllib.request.urlopen(u,timeout=60).read())).convert('RGB')
for s in new:
  if not s.get('ln'):continue
  l=H.line_of(s);n=max(1,round(l.length/float(sys.argv[2])))
  for j in range(n):
    p=l.interpolate((j+.5)/n,normalized=True);q=l.interpolate(min(l.length,(j+.5)*l.length/n+2));x,z=p.x,-p.y
    if box and not(box[0]<x<box[2] and box[1]<z<box[3]):continue
    if any(math.dist((x,z),d)<float(sys.argv[2])*.45 for d in done):continue
    done.append((x,z))
    try:m=photo(x,z)
    except Exception as e:print(e);continue
    d=ImageDraw.Draw(m);f=lambda X,Y:((X-x+45)/90*600,(-Y-z+45)/90*600)
    for S,c in((old,'#ffee00'),(new,'#00ffff')):
      for o in S:
        g=H.line_of(o)
        if g.distance(p)>45 or o.get('lv',0)!=s.get('lv',0):continue
        for e in(-1,1):
          k=g.offset_curve(e*o['w']/20)
          for r in getattr(k,'geoms',[k]):
            if len(r.coords)>1:d.line([f(*c2) for c2 in r.coords],fill=c,width=2 if S is new else 1)
        if S is new:d.line([f(*c2) for c2 in g.coords],fill='red',width=1)
    a=math.degrees(math.atan2(q.x-p.x,q.y-p.y))
    m=m.rotate(a,resample=Image.BICUBIC).crop((100,220,500,380));ImageDraw.Draw(m).text((3,3),f"{x:.0f},{z:.0f} ln{s['ln']} w{s['w']}",fill='white',stroke_width=2,stroke_fill='black')
    ims.append(m)
print(len(ims));C=4;o=Image.new('RGB',(400*C,162*((len(ims)+C-1)//C)))
for i,m in enumerate(ims):o.paste(m,(400*(i%C),162*(i//C)))
o.save(sys.argv[1],quality=85)
