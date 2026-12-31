import sys,json
sys.path.insert(0,'/tmp/claude-0/s/646766523543/scratchpad/bin')
from orto import photo
from PIL import Image,ImageDraw
from concurrent.futures import ThreadPoolExecutor
R='/home/user/gothenburg-3d/public/data/'
r=json.load(open(R+'roads.json')); r=r.get('segments') or r
b=json.load(open(R+'buildings.json')); f=json.load(open('/tmp/claude-0/s/646766523543/scratchpad/fresh.json'))
V=[(-370,-190,-230,-50),(-240,-520,520,-260)] if len(sys.argv)<2 else [tuple(map(float,a.split(','))) for a in sys.argv[2:]]
def one(v):
    x0,z0,x1,z1=v; k=1000/(x1-x0); im=photo(x0,z0,x1,z1,k).convert('RGB'); d=ImageDraw.Draw(im)
    L=lambda p:[((p[j]/10-x0)*k,(-p[j+1]/10-z0)*k) for j in range(0,len(p),2)]
    for s in r:
        d.line(L(s['p']),fill={'cycleway':(0,255,255),'path':(255,60,60),'footway':(255,60,60),'pedestrian':(255,60,60)}.get(s['c'],(255,255,0)),width=1)
    B=b.get('buildings') or b
    for q in B:
        p=q.get('p') or q.get('r') or q.get('f')
        if isinstance(p,list) and p:
            p=p if isinstance(p[0],(int,float)) else p[0]
            if isinstance(p[0],(int,float)): d.line(L(p+p[:2]),fill=(255,0,255))
    for q in f: d.line(L(q['p']),fill=(0,255,0),width=3)
    return im
with ThreadPoolExecutor(4) as e: ims=list(e.map(one,V))
W=2*1000; H=sum(max(i.height for i in ims[k:k+2]) for k in range(0,len(ims),2)); c=Image.new('RGB',(W,H)); y=0
for k in range(0,len(ims),2):
    for n,i in enumerate(ims[k:k+2]): c.paste(i,(n*1000,y))
    y+=max(i.height for i in ims[k:k+2])
c.save(sys.argv[1]); print(c.size)
