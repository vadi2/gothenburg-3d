import sys
from PIL import Image,ImageDraw
out,h,*fs=sys.argv[1:]; h=int(h); ims=[]
for f in fs:
    m=Image.open(f).convert('RGB'); m=m.resize((int(m.width*h/m.height),h)); ImageDraw.Draw(m).text((4,4),f.split('/')[-1],fill='red'); ims.append(m)
rows=[[]];w=0
for m in ims:
    if w+m.width>1900: rows.append([]);w=0
    rows[-1].append(m); w+=m.width
o=Image.new('RGB',(max(sum(m.width for m in r) for r in rows),h*len(rows)))
for j,r in enumerate(rows):
    x=0
    for m in r: o.paste(m,(x,j*h)); x+=m.width
o.save(out)
