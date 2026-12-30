# python3 orto.py out.jpg size_m "x,z" ... : aerial photo of 2025, north up, with the game's house outlines
import json,sys,math,io,urllib.request
from PIL import Image,ImageDraw
D='/home/user/gothenburg-3d/public/data/'
m=json.load(open(D+'meta.json'));lon,lat=m['origin'];K=111320;kx=K*math.cos(math.radians(lat))
B=json.load(open(D+'buildings.json'))['buildings'];out,S=sys.argv[1],float(sys.argv[2]);N=600
ps=[tuple(map(float,a.split(','))) for a in sys.argv[3:]];im=Image.new('RGB',(N*len(ps),N))
for i,(x,z) in enumerate(ps):
  b=(lon+(x-S/2)/kx,lat+(-z-S/2)/K,lon+(x+S/2)/kx,lat+(-z+S/2)/K)
  u=f"https://opengeodata.goteborg.se/services/ortofoto/wms/v1?service=WMS&version=1.3.0&request=GetMap&layers=orto_2025&styles=&crs=CRS:84&format=image/png&width={N}&height={N}&bbox="+','.join(f'{v:.8f}' for v in b)
  t=Image.open(io.BytesIO(urllib.request.urlopen(u,timeout=60).read())).convert('RGB');d=ImageDraw.Draw(t)
  for h in B:
    r=h['r'][0]
    if abs(r[0]/10-x)<S*2 and abs(-r[1]/10-z)<S*2: d.line([((a/10-x+S/2)*N/S,(-c/10-z+S/2)*N/S) for a,c in list(zip(r[::2],r[1::2]))+[(r[0],r[1])]],fill=(255,0,255),width=1)
  d.text((4,4),f'{x},{z}',fill=(255,255,0));im.paste(t,(N*i,0))
im.save(out,quality=88)
