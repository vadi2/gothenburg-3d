"""edgepic.py old.json new.json out.png x z [x z ...] : photo with survey edges (3066 red, 3071 orange, 3072 cyan, other white), old path yellow, new path green, streets magenta"""
import sys,json,math,urllib.request,io
from PIL import Image,ImageDraw
from shapely.geometry import LineString,box
A,B=[json.load(open(p))['segments'] for p in sys.argv[1:3]];K=json.load(open('data-raw/kerbs.json'))
N=780;R=18;P=list(zip(map(float,sys.argv[4::2]),map(float,sys.argv[5::2])));cols=2 if len(P)>1 else 1
W={'service':40,'residential':65,'primary':110,'secondary':100,'tertiary':80,'unclassified':60}
O=Image.new('RGB',(N*cols,N*((len(P)+cols-1)//cols)))
for q,(x,z) in enumerate(P):
    y=-z;lon,lat=11.9668,57.7072;M=111320.0;kx=M*math.cos(math.radians(lat));bb=(lon+(x-R)/kx,lat+(y-R)/M,lon+(x+R)/kx,lat+(y+R)/M)
    u=f"https://opengeodata.goteborg.se/services/ortofoto/wms/v2?service=WMS&version=1.3.0&request=GetMap&layers=orto_2025&styles=&crs=CRS:84&format=image/png&width={N}&height={N}&bbox="+','.join(f'{v:.8f}' for v in bb)
    im=Image.open(io.BytesIO(urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":"city-game-survey/1.0"}),timeout=100).read())).convert('RGB').point(lambda v:int(v*.75));d=ImageDraw.Draw(im);V=box(x-R,y-R,x+R,y+R);k=N/2/R
    def draw(geo,col,w=2):
        for l in getattr(geo,'geoms',[geo]):
            if l.geom_type=='LineString' and l.length>0: d.line([((a-x+R)*k,(y+R-b)*k) for a,b in l.coords],fill=col,width=w)
    for c,s,g in K:
        if abs(g[0]-x)>300 or abs(g[1]-y)>300: continue
        draw(LineString(list(zip(g[::2],g[1::2]))).intersection(V),{'3066':(255,40,40),'3071':(255,160,0),'3072':(0,230,255)}.get(str(c),(255,255,255)),3 if s else 2)
    ln=lambda s:LineString([(s['p'][j]/10,s['p'][j+1]/10) for j in range(0,len(s['p']),2)])
    for i,(a,b) in enumerate(zip(A,B)):
        if a['t']!='road' or len(a['p'])<4: continue
        l=ln(b)
        if not l.intersects(V): continue
        if a['c']=='cycleway':
            if a['p']!=b['p']: draw(ln(a).buffer(a.get('w',26)/20,cap_style='flat').boundary.intersection(V),(200,200,60),1)
            draw(l.buffer(b.get('w',26)/20,cap_style='flat').boundary.intersection(V),(40,255,40),2);draw(l.intersection(V),(40,255,40),1)
        elif a['c'] in W: draw(l.buffer(b.get('w',W[a['c']])/20,cap_style='flat').boundary.intersection(V),(255,60,255),1);draw(l.intersection(V),(255,60,255),1)
    d.text((5,5),f'{x:.0f},{z:.0f}',fill=(255,255,255));O.paste(im,(q%cols*N,q//cols*N))
O.save(sys.argv[3])
