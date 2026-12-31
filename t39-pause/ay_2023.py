# ae.py out x0 z0 x1 z1 px/m : aerial with a grid each 5 m, labels each 10 m
import sys,io,urllib.request
sys.path.insert(0,'/home/user/gothenburg-3d/pipeline')
import measure_heights as m
from PIL import Image,ImageDraw
out=sys.argv[1]; x0,z0,x1,z1,k=map(float,sys.argv[2:7]); W,H=round((x1-x0)*k),round((z1-z0)*k)
lon=lambda x:m.ORIGIN[0]+x/m.M_LON; lat=lambda z:m.ORIGIN[1]-z/m.M_LAT
u=f"https://opengeodata.goteborg.se/services/ortofoto/wms/v1?service=WMS&version=1.3.0&request=GetMap&layers=orto_2023&styles=&crs=CRS:84&format=image/jpeg&width={W}&height={H}&bbox={lon(x0):.8f},{lat(z1):.8f},{lon(x1):.8f},{lat(z0):.8f}"
im=Image.open(io.BytesIO(urllib.request.urlopen(u,timeout=100).read())).convert('RGB'); o=Image.new('RGBA',im.size,(0,0,0,0)); d=ImageDraw.Draw(o)
a=int(-(-x0//5)*5)
for x in range(a,int(x1)+1,5): d.line([((x-x0)*k,0),((x-x0)*k,H)],fill=(255,255,0,150 if x%10==0 else 60)); x%10==0 and d.text(((x-x0)*k+2,2),str(x),fill=(0,255,255,255))
for z in range(int(-(-z0//5)*5),int(z1)+1,5): d.line([(0,(z-z0)*k),(W,(z-z0)*k)],fill=(255,255,0,150 if z%10==0 else 60)); z%10==0 and d.text((2,(z-z0)*k+2),str(z),fill=(0,255,255,255))
Image.alpha_composite(im.convert('RGBA'),o).convert('RGB').save(out)
