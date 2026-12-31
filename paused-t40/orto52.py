"""orto.py name x0 x1 z0 z1 [px/m]: the city's aerial photo with a grid and the data outlines."""
import sys,math,json,subprocess
from PIL import Image,ImageDraw
n=sys.argv[1];x0,x1,z0,z1=map(float,sys.argv[2:6]);K=float(sys.argv[6]) if len(sys.argv)>6 else 14
LA=111320.;LO=111320*math.cos(math.radians(57.7072))
b=(11.9668+x0/LO,57.7072-z1/LA,11.9668+x1/LO,57.7072-z0/LA);w,h=int((x1-x0)*K),int((z1-z0)*K)
u="https://opengeodata.goteborg.se/services/ortofoto/wms/v1?service=WMS&version=1.3.0&request=GetMap&layers=orto_2025&styles=&crs=CRS:84&format=image/jpeg&width=%d&height=%d&bbox=%s"%(w,h,",".join("%.8f"%v for v in b))
subprocess.run(["curl","-sS","-o","dl/orto/%s.jpg"%n,u],check=True)
im=Image.open("dl/orto/%s.jpg"%n).convert("RGB");D=ImageDraw.Draw(im)
for q in [json.loads(l.rstrip().rstrip(",")) for l in open("w52/public/data/buildings.json") if l.startswith("{") and "\"r\"" in l and len(l)<200000]:
  for r in q["r"]:
    if x0-60<r[0]/10<x1+60 and z0-60<-r[1]/10<z1+60: D.line([((r[i]/10-x0)*K,(-r[i+1]/10-z0)*K) for i in list(range(0,len(r),2))+[0]],fill="yellow",width=1)
for x in range(int(x0//10*10)+10,int(x1),10): D.text(((x-x0)*K,2),str(x),fill="lime");D.line([((x-x0)*K,0),((x-x0)*K,h)],fill="#0a0" if x%50==0 else "#464")
for z in range(int(z0//10*10)+10,int(z1),10): D.text((2,(z-z0)*K),str(z),fill="lime");D.line([(0,(z-z0)*K),(w,(z-z0)*K)],fill="#464")
im.save("r/o_%s.png"%n)
