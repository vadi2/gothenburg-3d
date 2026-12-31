import sys
from PIL import Image,ImageDraw
out,w,*fs=sys.argv[1:]; w=int(w); r=[Image.open(f).convert('RGB') for f in fs]; h=360
o=Image.new('RGB',(w*640,-(-len(r)//w)*h))
for i,im in enumerate(r): o.paste(im.resize((640,360)),(i%w*640,i//w*h)); ImageDraw.Draw(o).text((i%w*640+5,i//w*h+4),fs[i],fill='red')
o.save(out)
