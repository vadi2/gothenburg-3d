import sys
from PIL import Image
S='/tmp/claude-0/s/646766523543/scratchpad/r8p/'
out,*names=sys.argv[1:]
im=Image.new('RGB',(1600,450*len(names)))
for i,n in enumerate(names):
    for j in (0,1): im.paste(Image.open(f'{S}b{j}-{n}.png').convert('RGB').resize((800,450)),(800*j,450*i))
im.save(S+out)
