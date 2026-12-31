import sys
sys.path.insert(0,'/tmp/claude-0/s/646766523543/scratchpad/bin')
from orto import photo
from PIL import Image,ImageDraw
from concurrent.futures import ThreadPoolExecutor
# spots.py out.jpg half px x,z ...
H=float(sys.argv[2]);S=int(sys.argv[3]);P=[tuple(map(float,a.split(','))) for a in sys.argv[4:]];n=4
o=Image.new('RGB',(n*S,-(-len(P)//n)*S))
def f(p):
  im=photo(p[0]-H,p[1]-H,p[0]+H,p[1]+H,S/2/H);ImageDraw.Draw(im).text((4,4),f'{p[0]:.0f},{p[1]:.0f}',fill=(255,255,0));return im
with ThreadPoolExecutor(6) as e:
  for i,im in enumerate(e.map(f,P)):o.paste(im,(i%n*S,i//n*S))
o.save(sys.argv[1])
