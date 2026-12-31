import sys
from PIL import Image,ImageDraw
d=sys.argv[1];f=sys.argv[2:]
o=Image.new('RGB',(1500,428*((len(f)+1)//2)))
for i,n in enumerate(f):
  m=Image.open(f'{d}/{n}.png').convert('RGB').resize((746,420));ImageDraw.Draw(m).text((8,8),n,fill='red');o.paste(m,((i%2)*752,(i//2)*428))
o.save(f'{d}/sheet.jpg')
