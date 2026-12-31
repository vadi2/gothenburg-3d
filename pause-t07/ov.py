import json,sys
from PIL import Image,ImageDraw
x0,y0,s,k=map(float,sys.argv[2:6]);im=Image.open(sys.argv[1]).convert('RGB').resize((int(s*k),int(s*k)));d=ImageDraw.Draw(im)
for b in json.load(open(sys.argv[6])):
    r=b['r'];p=[((r[i]/10-x0)*k,(s-(r[i+1]/10-y0))*k) for i in range(0,len(r),2)];d.line(p+[p[0]],fill=(0,255,255),width=2);d.text(((b['x']-x0)*k-20,(s-(b['y']-y0))*k),f"{b['x']:.0f},{b['y']:.0f}",fill=(255,255,0))
im.save(sys.argv[7],quality=90)
