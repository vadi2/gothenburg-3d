import sys
from PIL import Image,ImageDraw
i,x0,y0,x1,y1,s,out=sys.argv[1],*map(float,sys.argv[2:7]),sys.argv[7]
im=Image.open(f'p{i}.jpg').crop(tuple(map(int,(x0,y0,x1,y1))));im=im.resize((int(im.width*s),int(im.height*s)))
d=ImageDraw.Draw(im)
for x in range(int(x0//100+1)*100,int(x1),100):
  u=(x-x0)*s;d.line((u,0,u,im.height),fill=(255,0,255) if x%500==0 else (120,120,255));d.text((u+2,2),str(x),fill=(255,0,0))
for y in range(int(y0//100)*100,int(y1),100):
  u=(y-y0)*s;d.line((0,u,im.width,u),fill=(120,120,255));d.text((2,u+2),str(y),fill=(255,0,0))
im.save(out)
