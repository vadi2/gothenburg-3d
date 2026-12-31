import json,math
V=json.load(open('../r72/prof.json')); top={}
for x,y,z in V:
    k=(round(x*2)/2,round(z*2)/2); top[k]=max(top.get(k,-9),y+.02)
d=json.load(open('../r72/grid.json')); G={}
for x,z,q,a,b,h in d['pts']:
    v=[y for y,nm in h if y>0.1]
    if v: G[(round(x*2),round(-z*2))]=min(v)
def run(f):
    q=json.load(open(f))['loop']['p']; P=[(q[i]/10,q[i+1]/10) for i in range(0,len(q),2)]; P.append(P[0]); S=[0]
    for a,b in zip(P,P[1:]): S.append(S[-1]+math.dist(a,b))
    import bisect
    def at(s):
        s%=S[-1]; i=max(1,bisect.bisect_left(S,s)); k=(s-S[i-1])/(S[i]-S[i-1]); return [P[i-1][j]+(P[i][j]-P[i-1][j])*k for j in (0,1)]
    for u,(e,n) in enumerate([[-232,-143],[212,-404],[-59.5,-594.5]]):
        m=min(range(int(S[-1])),key=lambda s:math.dist(at(s),(e,n))); bad={}; gaps=[]
        for s in [m+i*.5 for i in range(-50,51)]:
            a,c=at(s-16.8*.35),at(s+16.8*.35); X,Y=(a[0]+c[0])/2,(a[1]+c[1])/2; h=math.atan2(c[1]-a[1],c[0]-a[0])
            for (x,z),t in top.items():
                g=G.get((round((X+z*math.cos(h)-x*math.sin(h)*-1*-1)*2),round((Y+z*math.sin(h)+x*math.cos(h))*2)))
                if g is not None: gaps.append((g-t,x,z,g,round(t,2),s-m))
        gaps.sort(); print(u,'touch',sum(g[0]<0 for g in gaps),'of',len(gaps),[tuple(round(v,2) for v in g) for g in gaps[:5]])
run('../r72/old.json'); run('src/features/boats.data.json')
