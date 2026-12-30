import sys,json,os
from PIL import Image,ImageDraw
P='/tmp/claude-0/s/598194872503/scratchpad/see/';L=json.load(open(sys.argv[1]));tag=sys.argv[2];W,H=640,360
for s in range(0,len(L),4):
  im=Image.new('RGB',(W*3,H*4));d=ImageDraw.Draw(im)
  for r,q in enumerate(L[s:s+4]):
    for j in range(3):
      f=f'{P}{tag}/{s+r:02d}_{j}.jpg'
      if j<len(q['cams']) and os.path.exists(f): im.paste(Image.open(f).resize((W,H),Image.LANCZOS),(j*W,r*H));d.text((j*W+4,r*H+3),f"{s+r} {q['n']} {q['cams'][j][:2]}",fill=(255,255,0))
  im.save(f'{P}{tag}_{s:02d}.jpg',quality=88)
