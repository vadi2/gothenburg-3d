import json,sys,math
S=json.load(open('/home/user/gothenburg-3d/public/data/roads.json'))['segments']
for a in sys.argv[1:]:
    x,z,R=map(float,a.split(',')); print('==',a)
    for i,s in enumerate(S):
        p=s['p']; b=9e9
        for j in range(0,len(p)-2,2):
            ax,az,bx,bz=p[j]/10,-p[j+1]/10,p[j+2]/10,-p[j+3]/10
            L=(bx-ax)**2+(bz-az)**2 or 1e-9; t=max(0,min(1,((x-ax)*(bx-ax)+(z-az)*(bz-az))/L)); b=min(b,math.hypot(x-ax-t*(bx-ax),z-az-t*(bz-az)))
        if b<R: print(i,round(b,1),s['t'],s['c'],{k:v for k,v in s.items() if k not in('p','t','c')},p[:4],p[-2:])
