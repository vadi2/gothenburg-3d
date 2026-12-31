"""over2.py roads.json out.png x z R layer : aerial photo with every way's edges, numbered."""
import sys,json,math,urllib.request,io
from PIL import Image,ImageDraw
from shapely.geometry import LineString,box
d=json.load(open(sys.argv[1]))['segments'];x,z,R=map(float,sys.argv[3:6]);y=-z;N=1400;k=N/2/R
lon,lat=11.9668,57.7072;M=111320.0;kx=M*math.cos(math.radians(lat));bb=(lon+(x-R)/kx,lat+(y-R)/M,lon+(x+R)/kx,lat+(y+R)/M)
u=f"https://opengeodata.goteborg.se/services/ortofoto/wms/v2?service=WMS&version=1.3.0&request=GetMap&layers={sys.argv[6]}&styles=&crs=CRS:84&format=image/png&width={N}&height={N}&bbox="+','.join(f'{v:.8f}' for v in bb)
im=Image.open(io.BytesIO(urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":"city-game-survey/1.0"}),timeout=100).read())).convert('RGB');raw=im.copy();dr=ImageDraw.Draw(im);view=box(x-R,y-R,x+R,y+R)
W={'service':40,'residential':60,'secondary':80,'tertiary':80,'footway':20,'path':20,'cycleway':26}
for i,s in enumerate(d):
    if len(s['p'])<4: continue
    L=LineString([(s['p'][j]/10,s['p'][j+1]/10) for j in range(0,len(s['p']),2)]).intersection(view)
    if L.is_empty: continue
    col={'cycleway':(60,255,60),'footway':(255,170,0),'path':(255,170,0)}.get(s['c'],(255,60,60) if s['t']=='road' else (80,160,255))
    for l in getattr(L,'geoms',[L]):
        if l.length<.5: continue
        g=l.buffer(s.get('w',W.get(s['c'],30))/20,cap_style='flat')
        for ring in ([g.exterior] if g.geom_type=='Polygon' else [q.exterior for q in g.geoms]): dr.line([((px-x+R)*k,(y+R-py)*k) for px,py in ring.coords],fill=col,width=2)
        m=l.interpolate(.5,normalized=True);dr.text(((m.x-x+R)*k,(y+R-m.y)*k),str(i),fill=(255,255,0))
o=Image.new('RGB',(2*N,N));o.paste(raw,(0,0));o.paste(im,(N,0));o.save(sys.argv[2])
