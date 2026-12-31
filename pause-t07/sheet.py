import sys
from PIL import Image
o,cols,*f=sys.argv[1:];cols=int(cols);w,h=1600//cols,(1600//cols)*620//1100
s=Image.new('RGB',(1600,h*((len(f)+cols-1)//cols)))
for i,p in enumerate(f):s.paste(Image.open(p).convert('RGB').resize((w,h)),(i%cols*w,i//cols*h))
s.save(o)
