import sys
from PIL import Image
# pair.py out.jpg w name... : before (xb) left, after (xa) right
from orto import photo
out,pre_b,pre_a,W=sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4]);N=sys.argv[5:]
H=W*9//16;o=Image.new('RGB',(2*W,H*len(N)))
for i,n in enumerate(N):
  for j,p in enumerate((pre_b,pre_a)):
    try:o.paste(Image.open(f'shots/{p}{n}.png').convert('RGB').resize((W,H)),(j*W,i*H))
    except FileNotFoundError as e:print(e)
o.save(out)
