import sys,json;sys.path.insert(0,'/tmp/claude-0/s/646766523543/scratchpad/bin')
from orto import photo
from PIL import ImageDraw,Image
S='/tmp/claude-0/s/646766523543/scratchpad/'
X0,Z0,X1,Z1=map(float,sys.argv[1:5]);k=float(sys.argv[5]);src=sys.argv[6];out=sys.argv[7]
r=photo(X0,Z0,X1,Z1,k); r=(r[0] if isinstance(r,tuple) else r).convert('RGB');d=ImageDraw.Draw(r)
f=lambda p:[((p[i]/10-X0)*k,(-p[i+1]/10-Z0)*k) for i in range(0,len(p),2)]
for a in json.load(open(S+'riders/public/data/garden-paving.json'))['paved']:
  if a[0]==0 and any(X0<x/10<X1 and Z0<-y/10<Z1 for x,y in zip(a[1][::2],a[1][1::2])):
    for g in a[1:]: d.line(f(g+g[:2]),fill='yellow',width=1)
for i,s in enumerate(json.load(open(src))['segments']):
  if s['t']!='road' or not any(X0<x/10<X1 and Z0<-y/10<Z1 for x,y in zip(s['p'][::2],s['p'][1::2])): continue
  q=f(s['p']);d.line(q,fill='cyan' if s['c']=='footway' else 'red' if s['c']=='cycleway' else 'white',width=2)
  for x,y in q: d.ellipse((x-2,y-2,x+2,y+2),fill='blue')
  if s['c'] in('footway','path'): 
    m=q[len(q)//2];d.text((m[0]+4,m[1]),str(i),fill='white')
    if len(sys.argv)>8: print(i,s['c'],s.get('n'),s.get('w'),[(p/10,-t/10) for p,t in zip(s['p'][::2],s['p'][1::2])])
r.save(out);print(r.size)
