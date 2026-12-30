import sys
from PIL import Image
d=sys.argv[1]; n=sys.argv[2:]; w,h=1000,562
o=Image.new('RGB',(2*w,h*((len(n)+1)//2)))
for i,k in enumerate(n): o.paste(Image.open(f'{d}/{k}.png').convert('RGB').resize((w,h)),(w*(i%2),h*(i//2)))
o.save(f'{d}/grid.png')
