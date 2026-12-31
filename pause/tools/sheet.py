import sys
from PIL import Image
out,cols,*f=sys.argv[1:]; cols=int(cols); W=760
ims=[Image.open(x).convert('RGB') for x in f]; ims=[i.resize((W,int(i.height*W/i.width))) for i in ims]
rows=[ims[i:i+cols] for i in range(0,len(ims),cols)]; o=Image.new('RGB',(W*cols,sum(max(i.height for i in r) for r in rows))); y=0
for r in rows:
    for k,i in enumerate(r): o.paste(i,(k*W,y))
    y+=max(i.height for i in r)
o.save(out,quality=85)
