import sys,json,os
from PIL import Image,ImageDraw
P='/tmp/claude-0/s/598194872503/scratchpad'
tag,file,a,b=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4])
st=json.load(open(file));W,H=480,270;R=5
for s in range(a,b,R):
  im=Image.new('RGB',(W*4,H*R));d=ImageDraw.Draw(im)
  for r in range(R):
    k=s+r
    if k>=min(b,len(st)): break
    q=st[k]
    for j in range(4):
      f=f'{P}/walk/{tag}/{k:04d}_{j}.jpg'
      if os.path.exists(f): im.paste(Image.open(f).resize((W,H),Image.LANCZOS),(j*W,r*H))
      t=f"{k} {q['n'][:22]} {q['x']},{q['z']} {(q['deg']+90*j)%360}"
      d.rectangle((j*W,r*H,j*W+7*len(t)+4,r*H+13),fill=(0,0,0));d.text((j*W+3,r*H+1),t,fill=(255,255,0))
  im.save(f'{P}/walk/{tag}_{s:04d}.jpg',quality=88)
