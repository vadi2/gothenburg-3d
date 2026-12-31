import sys,glob
from PIL import Image,ImageDraw
pre,out=sys.argv[1:3]; fs=sorted(sum([glob.glob(p+'*.png') for p in pre.split(',')],[]))
if not fs: sys.exit('no shots for '+pre)
W,H=990,630; r=(len(fs)+1)//2; S=Image.new('RGB',(W*2,H*r))
for i,f in enumerate(fs):
  im=Image.open(f).convert('RGB').resize((W,H)); ImageDraw.Draw(im).text((8,8),f.split('/')[-1],fill='red'); S.paste(im,(i%2*W,i//2*H))
S.save(out)
