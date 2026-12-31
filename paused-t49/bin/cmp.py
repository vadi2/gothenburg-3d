"""cmp.py out.png layer idx ... : strips of photo with old edges (red) and new edges (green) round the place that moved most."""
import sys,json,math,urllib.request,io
from PIL import Image,ImageDraw
from shapely.geometry import LineString,Point
S='/tmp/claude-0/s/646766523543/scratchpad/'
a=json.load(open(S+'old-roads.json'))['segments'];b=json.load(open('/home/user/gothenburg-3d/public/data/roads.json'))['segments']
lon,lat=11.9668,57.7072;M=111320.0;kx=M*math.cos(math.radians(lat));k=12;R=22
ln=lambda p:LineString([(p[i]/10,p[i+1]/10) for i in range(0,len(p),2)])
ids=list(map(int,sys.argv[3:]));N=2*R*k;pic=Image.new('RGB',(N*4,N*math.ceil(len(ids)/4)))
for n,i in enumerate(ids):
    A,B=ln(a[i]['p']),ln(b[i]['p']);c=max((A.interpolate(d) for d in range(0,int(A.length)+1,3)),key=lambda q:q.distance(B))
    x,y=c.x,c.y;bb=(lon+(x-R)/kx,lat+(y-R)/M,lon+(x+R)/kx,lat+(y+R)/M)
    u=f"https://opengeodata.goteborg.se/services/ortofoto/wms/v2?service=WMS&version=1.3.0&request=GetMap&layers={sys.argv[2]}&styles=&crs=CRS:84&format=image/png&width={N}&height={N}&bbox="+','.join(f'{v:.8f}' for v in bb)
    im=Image.open(io.BytesIO(urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":"city-game-survey/1.0"}),timeout=100).read())).convert('RGB');dr=ImageDraw.Draw(im)
    for L,s,col in((A,a[i],(255,40,40)),(B,b[i],(60,255,60))):
        g=L.buffer(s.get('w',26)/20,cap_style='flat')
        for ring in ([g.exterior] if g.geom_type=='Polygon' else [q.exterior for q in g.geoms]): dr.line([((px-x+R)*k,(y+R-py)*k) for px,py in ring.coords],fill=col,width=2)
    dr.text((5,5),f'{i} ({x:.0f},{-y:.0f})',fill=(255,255,0));pic.paste(im,(n%4*N,n//4*N))
pic.save(sys.argv[1])
