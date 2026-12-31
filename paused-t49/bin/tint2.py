import sys,json,numpy as np
sys.path.insert(0,'/tmp/claude-0/s/646766523543/scratchpad/bin')
from orto import photo
from shapely.geometry import LineString
R=json.load(open('/tmp/claude-0/s/646766523543/scratchpad/r3/public/data/roads.json'))['segments']
rows=[]
for k,s in enumerate(R):
  if s['c']!='cycleway' or not(s.get('f',0)>1 and not s.get('s')): continue
  g=LineString([(a/10,-b/10) for a,b in zip(s['p'][::2],s['p'][1::2])])
  if g.length<50: continue
  w=s['w']/10;walk=min(2,w*.43);side=-1 if s['f']==2 else 1
  wo=side*(w-walk)/2;ro=-side*walk/2
  A=[];B=[]
  for t in np.arange(5,g.length-5,max(12,g.length/8)):
    p=g.interpolate(t);q=g.interpolate(t+1);ux,uz=q.x-p.x,q.y-p.y
    try: im=photo(p.x-5,p.y-5,p.x+5,p.y+5,10);im=(im[0] if isinstance(im,tuple) else im).convert('RGB')
    except Exception as e: continue
    a=np.asarray(im).astype(float)
    def at(o):
      x,z=5-uz*o,5+ux*o;i,j=int(z*10),int(x*10);return np.median(a[max(0,i-3):i+4,max(0,j-3):j+4].reshape(-1,3),axis=0)
    c,d=at(wo),at(ro)
    if c.sum()>270 and d.sum()>270: A.append(c);B.append(d)
  if len(A)<3: rows.append((round(g.length),k,'shade',len(A)));continue
  f=lambda M:(np.median(M,axis=0)); r=lambda c:c[0]/c[2]
  ca,cb=f(np.array(A)),f(np.array(B))
  rows.append((round(g.length),k,tuple(map(int,(g.interpolate(.5,True).x,g.interpolate(.5,True).y))),len(A),'walk',ca.astype(int).tolist(),'ride',cb.astype(int).tolist(),'R/B %.2f %.2f'%(r(ca),r(cb))))
for q in sorted(rows,key=lambda q:-q[0]): print(*q)
