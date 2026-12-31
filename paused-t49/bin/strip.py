"""strip.py out.png segIndex layer : aerial photo straightened along a path; rows of 100 m, 10 px/m, +-7 m; red = its middle, ticks every 10 m, yellow = its edges."""
import sys, json, math, urllib.request, io
from PIL import Image, ImageDraw
import numpy as np
out,ix,layer=sys.argv[1:]; s=json.load(open("/home/user/gothenburg-3d/public/data/roads.json"))["segments"][int(ix)]
p=[(s["p"][i]/10,-s["p"][i+1]/10) for i in range(0,len(s["p"]),2)]; print({k:v for k,v in s.items() if k!="p"}, p)
lon,lat=11.9668,57.7072; M=111320.0; kx=M*math.cos(math.radians(lat)); K=10; R=7
cum=[0]
for a,b in zip(p,p[1:]): cum.append(cum[-1]+math.dist(a,b))
L=cum[-1]; rows=math.ceil(L/100); print("length",L); pic=Image.new("RGB",(1000,rows*(2*R*K+14)),(0,0,0)); dr=ImageDraw.Draw(pic)
def at(d):
    i=max(0,min(len(p)-2,next((k for k in range(len(p)-1) if cum[k+1]>=d),len(p)-2))); t=(d-cum[i])/((cum[i+1]-cum[i]) or 1); a,b=p[i],p[i+1]; l=math.dist(a,b) or 1
    return a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,(b[0]-a[0])/l,(b[1]-a[1])/l
for r in range(rows):
    ds=np.arange(r*100,min(L,(r+1)*100),1/K); q=np.array([at(d) for d in ds]); x0,z0=q[:,0].min()-9,q[:,1].min()-9; x1,z1=q[:,0].max()+9,q[:,1].max()+9
    k=min(12,2400/max(x1-x0,z1-z0)); W,H=round((x1-x0)*k),round((z1-z0)*k); b=(lon+x0/kx,lat-z1/M,lon+x1/kx,lat-z0/M)
    u=f"https://opengeodata.goteborg.se/services/ortofoto/wms/v2?service=WMS&version=1.3.0&request=GetMap&layers={layer}&styles=&crs=CRS:84&format=image/png&width={W}&height={H}&bbox="+",".join(f"{v:.8f}" for v in b)
    im=np.asarray(Image.open(io.BytesIO(urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":"city-game-survey/1.0"}),timeout=100).read())).convert("RGB"))
    off=np.arange(-R,R,1/K)[:,None] # up = left of travel
    X=q[:,0]+(-q[:,3])*off; Z=q[:,1]+q[:,2]*off
    a=im[np.clip(((Z-z0)*k).astype(int),0,H-1),np.clip(((X-x0)*k).astype(int),0,W-1)]
    y=r*(2*R*K+14); pic.paste(Image.fromarray(a.astype("uint8")),(0,y)); mid=y+R*K; h=s.get("w",30)/20*K
    dr.line([(0,mid),(len(ds),mid)],fill=(255,0,0)); [dr.line([(0,mid+e),(len(ds),mid+e)],fill=(255,230,0)) for e in(-h,h)]
    for t in range(0,1000,100): dr.line([(t,y+140),(t,y+148)],fill=(255,255,255))
pic.save(out)
