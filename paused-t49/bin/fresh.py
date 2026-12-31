import json,math,sys
from shapely import STRtree
from shapely.geometry import LineString
from shapely.ops import substring,nearest_points
K=111320*math.cos(math.radians(57.7072))
d={w['id']:w for w in json.load(open(sys.argv[1]))['elements'] if w.get('geometry')}
r=json.load(open(sys.argv[2])); r=r if isinstance(r,list) else r.get('roads') or r.get('segments')
IDS=[1594096698,1178794928,1148778991,1595255660,1593843281,1595488354,28573768,1593843279,1593843278,1567433669,192930303,1207706847,1595488357]
ln=lambda p:LineString([(p[j]/10,p[j+1]/10) for j in range(0,len(p),2)])
S=[s for s in r if s['c'] in('cycleway','path','footway','pedestrian')]
G=[ln(s['p']) for s in S]; T=STRtree(G); full={i:LineString([((p['lon']-11.9668)*K,(p['lat']-57.7072)*111320) for p in d[i]['geometry']]) for i in IDS}
out=[]
for i in IDS:
    l=full[i]; n=int(l.length)+1; q=[l.interpolate(min(k,l.length)) for k in range(n+1)]
    D=[G[T.nearest(a)].distance(a) for a in q]; k=0
    while k<=n:
        if D[k]>3.5:
            a=k
            while k<=n and D[k]>3.5: k+=1
            b=k-1
            if b-a>=8:
                while a>0 and D[a]>.6 : a-=1
                while b<n and D[b]>.6: b+=1
                g=list(substring(l,a,min(b,l.length)).coords)
                # snap to the network, or to another new way
                info=[]
                for e in (0,-1):
                    from shapely.geometry import Point
                    P=Point(g[e]); j=T.nearest(P); dd=G[j].distance(P); info.append((S[j]['c'],S[j].get('f'),S[j].get('w'),round(dd,1)))
                    if dd<4:
                        c=G[j].coords; ends=[c[0],c[-1]]; z=min(ends,key=lambda v:math.dist(v,g[e])); t=z if math.dist(z,g[e])<3 else G[j].interpolate(G[j].project(P)).coords[0]
                        if dd>.05: g=[t]+g if e==0 else g+[t]
                g=[(round(x*10),round(y*10)) for x,y in LineString(g).simplify(.08).coords]
                out.append({'id':i,'p':[v for xy in g for v in xy]}); print(i,round(LineString(g).length/10),info,(g[0][0]/10,-g[0][1]/10),(g[-1][0]/10,-g[-1][1]/10))
        k+=1
json.dump(out,open(sys.argv[3],'w'))
