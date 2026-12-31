import sys,subprocess,json; sys.path.insert(0,'/home/user/gothenburg-3d/pipeline')
from extract_layout import sweref
from PIL import Image,ImageDraw
out,x0,x1,z0,z1,ppm,layer=sys.argv[1],*map(float,sys.argv[2:7]),sys.argv[7]
# image of the game's box, corners through sweref (rotation of the grid is under 0.1 degree here)
e0,n0=sweref(x0,-z1); e1,n1=sweref(x1,-z0)
W,H=int((x1-x0)*ppm),int((z1-z0)*ppm)
u=f"https://opengeodata.goteborg.se/services/ortofoto/wms/v2?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS={layer}&STYLES=&CRS=EPSG:3007&BBOX={n0},{e0},{n1},{e1}&WIDTH={W}&HEIGHT={H}&FORMAT=image/jpeg"
subprocess.run(['curl','-sS','-A','reference-check/1.0','-o',out+'.jpg',u],check=True)
im=Image.open(out+'.jpg').convert('RGB'); d=ImageDraw.Draw(im)
for x in range(int(x0//10*10),int(x1)+1,10):
    d.line([((x-x0)*ppm,0),((x-x0)*ppm,H)],fill=(255,0,0) if x%50==0 else (255,255,0)); d.text(((x-x0)*ppm+2,2),str(x),fill=(255,0,0))
for z in range(int(z0//10*10),int(z1)+1,10):
    d.line([(0,(z-z0)*ppm),(W,(z-z0)*ppm)],fill=(255,0,0) if z%50==0 else (255,255,0)); d.text((2,(z-z0)*ppm+2),str(z),fill=(255,0,0))
if len(sys.argv)>8:
    for i in json.load(open('public/data/landuse.json'))['landuse']:
        for r in i['r']:
            P=[((r[k]/10-x0)*ppm,(-r[k+1]/10-z0)*ppm) for k in range(0,len(r),2)]
            if i['c']=='grass' and any(0<a<W and 0<b<H for a,b in P): d.polygon(P,outline=(0,255,0))
    for b in json.load(open('public/data/buildings.json'))['buildings']:
        r=b['r'][0];P=[((r[k]/10-x0)*ppm,(-r[k+1]/10-z0)*ppm) for k in range(0,len(r),2)]
        if any(0<a<W and 0<b<H for a,b in P): d.polygon(P,outline=(0,80,255))
im.save(out+'.png'); print(im.size)
