import json,statistics as st
from shapely.geometry import LineString
from shapely import STRtree
S='/tmp/claude-0/s/646766523543/scratchpad';R=json.load(open(S+'/r3/public/data/roads.json'))['segments']
K=[(str(k[0])[:4],LineString(list(zip(k[2][::2],k[2][1::2])))) for k in json.load(open('/home/user/gothenburg-3d/data-raw/kerbs.json')) if len(k[2])>=4]
T=STRtree([g for _,g in K]);H=7;tot={};runs=[]
for i,s in enumerate(R):
    if s['c']!='cycleway' or s.get('f',0)<2 or s.get('w',46)>=38 or s.get('tu') or s.get('br'):continue
    p=s['p'];l=LineString([(p[k]/10,p[k+1]/10) for k in range(0,len(p),2)])
    if l.length<25:continue
    to=1 if s['f']==2 else -1;n=int(l.length//4);G=[];kinds=[]
    for a in range(n):
        q=(a+.5)*l.length/n;u,v,c=l.interpolate(q-.5),l.interpolate(q+.5),l.interpolate(q);m=u.distance(v) or 1;nx,ny=-(v.y-u.y)/m*to,(v.x-u.x)/m*to
        ray=LineString([(c.x-nx*H,c.y-ny*H),(c.x+nx*H,c.y+ny*H)]);o=[]
        for j in T.query(ray,predicate='intersects'):
            x=K[j][1].intersection(ray)
            for z in getattr(x,'geoms',[x]):o.append((ray.project(z.centroid)-H,K[j][0]))
        o.sort();e=[]
        for d,t in o:
            if t in('3072','3066','3071') and (not e or d-e[-1][0]>.5):e.append((d,t))
        # positive = walking side. the pair the game took: nearest edges either side of the middle
        r=[x for x in e if x[0]<0];w=[x for x in e if x[0]>=0]
        if not r or not w:G.append(None);continue
        a0,b0=r[-1],w[0]
        out=w[1] if len(w)>1 and 1.2<=w[1][0]-b0[0]<=4 and '3072'in(w[1][1],) and b0[1]=='3072' else None
        inn=r[-2] if len(r)>1 and 1.6<=a0[0]-r[-2][0]<=4.5 and a0[1]=='3072' and r[-2][1]=='3072' else None
        G.append((a0[0],b0[0],out and out[0]-b0[0],inn and a0[0]-inn[0]))
    c=['w' if g and g[2] else 'r' if g and g[3] else '-' if g else '?' for g in G]
    c=[max(set(c[max(0,a-2):a+3]),key=c[max(0,a-2):a+3].count) for a in range(n)]
    a=0
    while a<n:
        b=a
        while b<n and c[b]==c[a]:b+=1
        L=(b-a)*l.length/n;tot[c[a]]=tot.get(c[a],0)+L
        if c[a] in 'wr' and L>=30:
            g=[x for x in G[a:b] if x];md=lambda k:round(st.median([x[k] for x in g if x[k] is not None] or [9]),1);sp=lambda k:round(st.pstdev([x[k] for x in g if x[k] is not None] or [9]),2)
            q=l.interpolate((a+b)/2*l.length/n);runs.append((round(L),i,c[a],s['f'],round(a*l.length/n),round(b*l.length/n),round(l.length),(round(q.x),-round(q.y)),md(0),md(1),md(2 if c[a]=='w' else 3),sp(2 if c[a]=='w' else 3)))
        a=b
print({k:round(v) for k,v in tot.items()});print(len(runs),sum(x[0] for x in runs))
for x in sorted(runs,reverse=True):print(*x)
