import sys
from PIL import Image
a,b=Image.open(sys.argv[1]),Image.open(sys.argv[2]);w=a.width//3;n=int(sys.argv[4]);o=Image.new('RGB',(w*4,w*((n+1)//2)))
for i in range(n):
    c=(i%3*w,i//3*w,i%3*w+w,i//3*w+w);y=i//2*w;x=i%2*2*w
    o.paste(a.crop(c),(x,y));o.paste(b.crop(c),(x+w,y))
h=o.height//2
o.crop((0,0,o.width,h)).save(sys.argv[3]+'1.png');o.crop((0,h,o.width,2*h)).save(sys.argv[3]+'2.png')
