"""red.py: along both cycle paths of Hisingsbron, where the aerial photo has red asphalt (metres along, world x z)"""
import sys,json,math
sys.path.insert(0,'/tmp/claude-0/s/646766523543/scratchpad/bin')
from orto import photo
r=json.load(open('/home/user/gothenburg-3d/public/data/roads.json')); r=r if isinstance(r,list) else r.get('roads') or r.get('segments')
for i in (32025,31567):
    p=[v/10 for v in r[i]['p']]; pts=[(p[k],-p[k+1]) for k in range(0,len(p),2)]
    runs=[];S=0;im=None
    for (ax,az),(bx,bz) in zip(pts,pts[1:]):
        L=math.dist((ax,az),(bx,bz)); nx,nz=-(bz-az)/L,(bx-ax)/L
        if L<1: S+=L; continue
        c0,c1,d0,d1=min(ax,bx)-5,max(ax,bx)+5,min(az,bz)-5,max(az,bz)+5; K=4
        im=photo(c0,d0,c1,d1,K).convert('RGB')
        s=0
        while s<L:
            n=0
            for o in [x*.25 for x in range(-12,13)]:
                x=ax+(bx-ax)*s/L+nx*o; z=az+(bz-az)*s/L+nz*o
                q=im.getpixel((min(im.width-1,int((x-c0)*K)),min(im.height-1,int((z-d0)*K))))
                n+= q[0]>1.25*q[1] and q[0]>1.2*q[2] and q[0]>110
            if n>=6:
                if runs and S+s-runs[-1][1]<1: runs[-1][1]=S+s; runs[-1][3]=(round(x,1),round(z,1))
                else: runs.append([S+s,S+s,(round(x,1),round(z,1)),None])
            s+=.25
        S+=L
    print(i,round(S),[[round(a,1),round(b,1),p,q] for a,b,p,q in runs if b-a>1])
