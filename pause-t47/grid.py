import sys,subprocess
from PIL import Image,ImageDraw
n,x0,z0,x1,z1,s=sys.argv[1],*map(float,sys.argv[2:7]); s=int(s)
subprocess.run(['python3','ov.py',n,*map(str,(x0,z0,x1,z1,s))],stdout=subprocess.DEVNULL)
i=Image.open(n+'_raw.png').convert('RGB').point(lambda v:min(255,int((v/255)**.7*255))); d=ImageDraw.Draw(i)
st=int(sys.argv[7]) if len(sys.argv)>7 else 10
x=x0-x0%st+st if x0%st else x0
while x<x1: d.line([((x-x0)*s,0),((x-x0)*s,i.size[1])],fill=(255,0,0)); d.text(((x-x0)*s+2,2),str(int(x)),fill=(255,0,0)); x+=st
z=z0-z0%st+st if z0%st else z0
while z<z1: d.line([(0,(z-z0)*s),(i.size[0],(z-z0)*s)],fill=(255,0,0)); d.text((2,(z-z0)*s+2),str(int(z)),fill=(255,0,0)); z+=st
i.save(n+'_g.png'); print(i.size)
