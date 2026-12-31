import sys
from PIL import Image
d,o,*n=sys.argv[1:]
W=Image.new('RGB',(1920,540*((len(n)+1)//2)))
for i,a in enumerate(n): W.paste(Image.open(f'{d}/{a}.png').convert('RGB'),((i%2)*960,(i//2)*540))
W.save(f'{d}/{o}.png')
