import sys
from PIL import Image
o,*f=sys.argv[1:]
ims=[]
for p in f:
    i=Image.open(p).convert('RGB'); i.thumbnail((900,640)); ims.append(i)
W=max(i.width for i in ims); H=max(i.height for i in ims); n=2
s=Image.new('RGB',(n*W,(len(ims)+1)//2*H))
for k,i in enumerate(ims): s.paste(i,(k%n*W,k//n*H))
s.save(o,quality=88)
