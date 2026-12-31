# air.py OUT name:x,z,h ... : aerial photo of 2025 cut to what the game's camera sees straight down from h m, saved as OUT_name.jpg
import sys,io,urllib.request,math
import pyproj
from PIL import Image
T=pyproj.Transformer.from_crs(4326,3007,always_xy=True)
MLAT=111320;MLON=111320*math.cos(math.radians(57.7072))
c=lambda x,z:T.transform(11.9668+x/MLON,57.7072-z/MLAT)
out=sys.argv[1]
for a in sys.argv[2:]:
    n,v=a.split(':');x,z,h=map(float,v.split(','));hz=h*math.tan(math.radians(30));hx=hz*16/9
    q=[c(x+i*hx,z+j*hz) for i,j in((-1,-1),(-1,1),(1,1),(1,-1))]
    e0=min(p[0] for p in q);e1=max(p[0] for p in q);n0=min(p[1] for p in q);n1=max(p[1] for p in q);W=2000;H=round(W*(n1-n0)/(e1-e0))
    u=f"https://opengeodata.goteborg.se/services/ortofoto/wms/v1?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=orto_2025&STYLES=&CRS=EPSG:3007&BBOX={n0},{e0},{n1},{e1}&WIDTH={W}&HEIGHT={H}&FORMAT=image/png"
    im=Image.open(io.BytesIO(urllib.request.urlopen(u,timeout=90).read())).convert('RGB')
    P=lambda p:((p[0]-e0)/(e1-e0)*W,(n1-p[1])/(n1-n0)*H)
    im.transform((1280,720),Image.QUAD,[w for p in q for w in P(p)],Image.BICUBIC).save(f'{out}_{n}.jpg',quality=92);print(n)
