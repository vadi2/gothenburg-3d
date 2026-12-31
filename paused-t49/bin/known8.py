import json,math,sys
rows=json.load(open('r8/public/data/roads.json'))['segments']
want={'avenyn':'Kungsportsavenyn','linne':'Linnégatan','vasa':'Vasagatan','ny':'Nya Allén','skepps':'Skeppsbron','first':'Första Långgatan','jarn':'Järntorget','kors':'Korsvägen','skane':'Skånegatan','sprang':'Sprängkullsgatan','goteb':'Götabergsgatan','sodra':'Södra Vägen','parkg':'Parkgatan','allegatan':'Norra Allégatan','stamp':'Stampgatan','drott':'Drottningtorget','oscar':'Oscarsleden','lindholm':'Lindholmsallén','stora':'Stora Hamngatan','ostra':'Östra Hamngatan','friggag':'Friggagatan','dag':'Dag Hammarskjöldsleden','slotts':'Slottsskogsgatan','ovreh':'Övre Husargatan','hising':'Hisingsbron','aschebergs':'Aschebergsgatan','orgryte':'Örgrytevägen','delsjo':'Delsjövägen','hjalmar':'Hjalmar Brantingsgatan','karl':'Karl Johansgatan'}
cy=[(w,w['p']) for w in rows if w.get('c')=='cycleway' and not w.get('tn')]
def segs(p):
    for i in range(0,len(p)-3,2): yield p[i],p[i+1],p[i+2],p[i+3]
V=[]
for k,n in want.items():
    P=[(a,b) for w in rows if w.get('n')==n and w['t']=='road' for a,b in zip(w['p'][::2],w['p'][1::2])]
    P=[q for q in P if math.hypot(*q)<45000]
    if not P: print('none',n); continue
    best=None
    P.sort(); mx=sorted(p[0] for p in P)[len(P)//2]; my=sorted(p[1] for p in P)[len(P)//2]
    for w,p in cy:
        for a,b,c,d in segs(p):
            L=math.hypot(c-a,d-b)
            if L<80: continue
            x,y=(a+c)/2,(b+d)/2
            dn=min(math.hypot(x-q[0],y-q[1]) for q in P[::max(1,len(P)//40)])
            if dn>400: continue
            s=math.hypot(x-mx,y-my)+dn*3-min(L,600)
            if best is None or s<best[0]: best=(s,(a,b,c,d,L),w)
    if not best: print('nopath',n); continue
    a,b,c,d,L=best[1]; x,z=(a+c)/20,-(b+d)/20; ux,uz=(c-a)/L,-(d-b)/L
    r=lambda v:round(v,1)
    for tag,s in(('A',1),('B',-1)):
        V.append(dict(name=k+tag,x=r(x),z=r(z),yaw=0,eye=[r(x-s*9*ux),2.6,r(z-s*9*uz)],at=[r(x+s*14*ux),0.3,r(z+s*14*uz)]))
    print(k,r(x),r(z),{q:v for q,v in best[2].items() if q!='p'})
json.dump(V,open('r8p/known.json','w'))
print(len(V))
