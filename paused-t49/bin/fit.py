"""fit.py roads.json : entries for seen_streets from a list of (index, base line, {d: offset}, extra); points of the line within the profile go to the offset, joined ones come along by "at" """
import json,sys,math
R=json.load(open(sys.argv[1]))['segments']
def entry(i,base,prof,extra='',keep=()):
    s=R[i];p=[(s['p'][j]/10,-s['p'][j+1]/10) for j in range(0,len(s['p']),2)]
    at={}
    for x,z in p:
        if (x,z) in keep: continue
        for (x0,z0,x1,z1),pr in zip(base,prof):
            L=math.dist((x0,z0),(x1,z1));u=((x1-x0)/L,(z1-z0)/L);n=(-u[1],u[0]);d=(x-x0)*u[0]+(z-z0)*u[1];o=(x-x0)*n[0]+(z-z0)*n[1];k=sorted(pr)
            if not k[0]-.5<=d<=k[-1]+.5 or abs(o)>16: continue
            d_=min(max(d,k[0]),k[-1])
            a=max(q for q in k if q<=d_);b=min(q for q in k if q>=d_)
            t=pr[a] if a==b else pr[a]+(pr[b]-pr[a])*(d_-a)/(b-a)
            new=(round(x+n[0]*(t-o),1),round(z+n[1]*(t-o),1))
            if math.dist(new,(x,z))>=.3: at[(x,z)]=new
            print(f'#  {i} {x},{z} d{d:.1f} {o:.1f}->{t:.1f}',file=sys.stderr)
            break
    body=', '.join(f'({a[0]}, {a[1]}): ({b[0]}, {b[1]})' for a,b in at.items())
    print(f'    {{"ends": [({p[0][0]}, {p[0][1]}), ({p[-1][0]}, {p[-1][1]})]{extra}, "at": {{{body}}}}},')
exec(open(sys.argv[2]).read())
