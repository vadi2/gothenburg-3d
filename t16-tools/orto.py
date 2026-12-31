import sys,urllib.request,io,json,math,re
from PIL import Image,ImageDraw
out=sys.argv[1]; x0,z0,x1,z1,k=map(float,sys.argv[2:7])
src=open('/home/user/gothenburg-3d/pipeline/measure_heights.py').read()+open('/home/user/gothenburg-3d/pipeline/build_city.py').read()
g={'math':math}
for l in src.split('\n'):
  if re.match(r'^(LAT0|LON0|ORIGIN|M_LAT|M_LON|R)\b.*=',l) :
    try: exec(l,g)
    except Exception as e: print(l,e)
O,ML,MN=g['ORIGIN'],g['M_LAT'],g['M_LON']; print(O,ML,MN)
W,H=int((x1-x0)*k),int((z1-z0)*k)
bb=(O[0]+x0/MN,O[1]-z1/ML,O[0]+x1/MN,O[1]-z0/ML)
u="https://opengeodata.goteborg.se/services/ortofoto/wms/v1?service=WMS&version=1.3.0&request=GetMap&layers=orto_2025&styles=&crs=CRS:84&format=image/jpeg&width=%d&height=%d&bbox=%s"%(W,H,",".join("%.8f"%v for v in bb))
im=Image.open(io.BytesIO(urllib.request.urlopen(u,timeout=120).read())).convert('RGB'); im.save(out)
d=ImageDraw.Draw(im); D='/home/user/gothenburg-3d/public/data/'
P=lambda x,z:((x-x0)*k,(z-z0)*k)
for l in json.load(open(D+'landuse.json'))['landuse']:
  if l['c'] not in('grass','garden','gravel'): continue
  for r in l['r']:
    q=[P(r[i]/10,-r[i+1]/10) for i in range(0,len(r),2)]
    if any(0<a<W and 0<b<H for a,b in q): d.line(q+q[:1],fill=(0,255,0) if l['c']!='gravel' else (255,0,255),width=2)
for v in range(int(x0//20*20+20),int(x1),20): d.line([P(v,z0),P(v,z1)],fill=(90,90,90)); d.text(P(v,z0),str(v),fill=(255,255,0))
for v in range(int(z0//20*20+20),int(z1),20): d.line([P(x0,v),P(x1,v)],fill=(90,90,90)); d.text(P(x0,v),str(v),fill=(255,255,0))
im.save(out.replace('.png','-l.png'))
