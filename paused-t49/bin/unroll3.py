"""unroll.py index s0 s1 half px_per_m out : the aerial photo unrolled along a road of roads.json; up = left of the drawn line; ticks each 10 m"""
import sys,json,math
sys.path.insert(0,'/tmp/claude-0/s/646766523543/scratchpad/bin')
from orto import photo
from PIL import Image,ImageDraw
from concurrent.futures import ThreadPoolExecutor
i=int(sys.argv[1]); s0,s1,h,k=map(float,sys.argv[2:6]); out=sys.argv[6]
r=json.load(open('/tmp/claude-0/s/646766523543/scratchpad/r3/public/data/roads.json')); r=r if isinstance(r,list) else r.get('roads') or r.get('segments')
p=[v/10 for v in r[i]['p']]; pts=[(p[j],-p[j+1]) for j in range(0,len(p),2)]
jobs=[];S=0
for (ax,az),(bx,bz) in zip(pts,pts[1:]):
    L=math.dist((ax,az),(bx,bz)); a,b=max(S,s0),min(S+L,s1)
    m=a
    while m<b-1e-6:
        e=min(b,m+40); t=lambda q:(ax+(bx-ax)*(q-S)/L,az+(bz-az)*(q-S)/L)
        jobs.append((m,e,t(m),t(e),((bx-ax)/L,(bz-az)/L))); m=e
    S+=L
def do(j):
    m,e,(x0,z0),(x1,z1),(ux,uz)=j; lx,lz=uz,-ux; L=e-m
    c=[(x0+ux*s+lx*o,z0+uz*s+lz*o) for s in(0,L) for o in(-h,h)]
    a,b,cx,d=min(q[0] for q in c)-1,min(q[1] for q in c)-1,max(q[0] for q in c)+1,max(q[1] for q in c)+1
    im=photo(a,b,cx,d,k); W,H=max(1,round(L*k)),round(2*h*k)
    return round((m-s0)*k),im.transform((W,H),Image.AFFINE,(ux,-lx,(x0+lx*h-a)*k,uz,-lz,(z0+lz*h-b)*k),Image.BICUBIC)
with ThreadPoolExecutor(6) as ex: parts=list(ex.map(do,jobs))
W=round((s1-s0)*k); o=Image.new('RGB',(W,round(2*h*k)))
for x,im in parts: o.paste(im,(x,0))
d=ImageDraw.Draw(o)
for q in range(math.ceil(s0/10)*10,int(s1),10): x=(q-s0)*k; d.line([(x,0),(x,5)],fill=(255,255,0)); d.text((x+2,0),str(q),fill=(255,255,0))
d.line([(0,h*k),(8,h*k)],fill=(255,0,0))
rows=math.ceil(W/1400); H=o.height; q=Image.new('RGB',(min(W,1400),rows*(H+6)))
for n in range(rows): q.paste(o.crop((n*1400,0,(n+1)*1400,H)),(0,n*(H+6)))
q.save(out); print(q.size)
