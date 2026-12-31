import json,random,math,sys
sys.path.insert(0,'/tmp/claude-0/s/646766523543/scratchpad/bin')
from orto import photo
from PIL import Image,ImageDraw
from concurrent.futures import ThreadPoolExecutor
D=json.load(open('/tmp/claude-0/s/646766523543/scratchpad/osm/all.json'));E=D.get('elements') or D
MO=111320*math.cos(math.radians(57.7072));random.seed(int(sys.argv[2]))
K=sys.argv[3:];n=6;S=300;T=[]
for r,k in enumerate(K):
  L=[e for e in E if e['type']=='node' and e['tags'].get('crossing:markings')==k and abs((e['lon']-11.9668)*MO)<3500]
  for c,e in enumerate(random.sample(L,n)): T.append((r,c,(e['lon']-11.9668)*MO,-(e['lat']-57.7072)*111320,k))
o=Image.new('RGB',(n*S,len(K)*S))
def f(t):
  r,c,x,z,k=t;im=photo(x-10,z-10,x+10,z+10,S/20);ImageDraw.Draw(im).text((4,4),f'{k} {x:.0f},{z:.0f}',fill=(255,255,0));return im
with ThreadPoolExecutor(6) as p:
  for t,im in zip(T,p.map(f,T)): o.paste(im,(t[1]*S,t[0]*S))
o.save(sys.argv[1])
