import sys
from PIL import Image
o,a,b,*n=sys.argv[1:]
im=Image.new('RGB',(1700,490*len(n)))
for i,k in enumerate(n):
  for j,d in enumerate((a,b)):
    im.paste(Image.open(f'shots/{d}/{k}.png').convert('RGB').resize((848,488)),(j*850,i*490))
im.save(o,quality=85)
