"""aerial.py out.png x0 z0 x1 z1 pxPerM layer : city aerial photo with the game's street (blue) and cycle lines (yellow) on it."""
import sys, json, math, urllib.request, io
from PIL import Image, ImageDraw
out,x0,z0,x1,z1,k,layer=sys.argv[1:]; x0,z0,x1,z1,k=map(float,(x0,z0,x1,z1,k))
lon,lat=11.9668,57.7072; M=111320.0; kx=M*math.cos(math.radians(lat)); W,H=round((x1-x0)*k),round((z1-z0)*k)
b=(lon+x0/kx,lat-z1/M,lon+x1/kx,lat-z0/M)
u=f"https://opengeodata.goteborg.se/services/ortofoto/wms/v2?service=WMS&version=1.3.0&request=GetMap&layers={layer}&styles=&crs=CRS:84&format=image/png&width={W}&height={H}&bbox="+",".join(f"{v:.8f}" for v in b)
d=urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":"city-game-survey/1.0"}),timeout=100).read()
im=Image.open(io.BytesIO(d)).convert("RGB"); im.save(out.replace(".png","-raw.png")); dr=ImageDraw.Draw(im)
for s in json.load(open("/home/user/gothenburg-3d/public/data/roads.json"))["segments"]:
    if s["t"]!="road" or s["c"] not in("cycleway","tertiary","residential"): continue
    p=s["p"]; q=[((p[i]/10-x0)*k,(-p[i+1]/10-z0)*k) for i in range(0,len(p),2)]
    dr.line(q,fill=(255,230,0) if s["c"]=="cycleway" else (60,120,255),width=2)
im.save(out)
