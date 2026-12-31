import json,math,sys
d=json.load(open('public/data/roads.json'))
if len(sys.argv)<2: print({k:(len(v) if hasattr(v,'__len__') else v) for k,v in d.items()}); sys.exit()
def dist(p,x,z):
  b=9e9
  for i in range(0,len(p)-2,2):
    ax,az,bx,bz=p[i]/10,-p[i+1]/10,p[i+2]/10,-p[i+3]/10
    l=(bx-ax)**2+(bz-az)**2 or 1;t=max(0,min(1,((x-ax)*(bx-ax)+(z-az)*(bz-az))/l))
    b=min(b,math.hypot(ax+t*(bx-ax)-x,az+t*(bz-az)-z))
  return b
for s in sys.argv[1:]:
  n,x,z=s.split(',');x=float(x);z=float(z);print('==',n)
  for key,R in d.items():
    if not isinstance(R,list): continue
    for i,r in enumerate(R):
      p=r.get('p') if isinstance(r,dict) else None
      if not p: continue
      q=dist(p,x,z)
      if q<8: print(' ',round(q,1),key,i,{k:v for k,v in r.items() if k!='p'},[round(a/10*(1 if j%2==0 else -1),1) for j,a in enumerate(p)][:14])
