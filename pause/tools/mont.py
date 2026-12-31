import sys
from PIL import Image
out,cols,w,d=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]; I=[Image.open(f'{d}/{n}.png').convert('RGB') for n in sys.argv[5:]]
I=[i.resize((w,int(i.height*w/i.width))) for i in I]; rows=[I[k:k+cols] for k in range(0,len(I),cols)]
o=Image.new('RGB',(w*cols,sum(max(i.height for i in r) for r in rows))); y=0
for r in rows:
    for k,i in enumerate(r): o.paste(i,(k*w,y))
    y+=max(i.height for i in r)
o.save(out,quality=88)
