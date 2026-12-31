import json,sys,math
x,z,r=map(float,sys.argv[1:4]);S=json.load(open('public/data/roads.json'))['segments']
for i,s in enumerate(S):
    p=[(s['p'][k]/10,-s['p'][k+1]/10) for k in range(0,len(s['p']),2)]
    d=1e9
    for a,b in zip(p,p[1:]):
        L=(b[0]-a[0])**2+(b[1]-a[1])**2 or 1;t=max(0,min(1,((x-a[0])*(b[0]-a[0])+(z-a[1])*(b[1]-a[1]))/L));d=min(d,math.hypot(a[0]+t*(b[0]-a[0])-x,a[1]+t*(b[1]-a[1])-z))
    if d<r:print(i,round(d,1),p[0],p[-1],{k:v for k,v in s.items() if k!='p'})
