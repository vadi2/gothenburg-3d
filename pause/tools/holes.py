import json,collections,shapely,numpy as np
d=json.load(open('public/data/landuse.json'))['landuse']
cem=shapely.union_all([shapely.Polygon(list(zip(a['r'][0][::2],a['r'][0][1::2]))).buffer(0) for a in d if a['c'] in('cemetery','grave_yard')])
H=[]
for a in d:
  if a['c']!='grass':continue
  for r in a['r'][1:]:
    p=shapely.Polygon(list(zip(r[::2],r[1::2])))
    if p.area<6000 and cem.contains(p.centroid): H.append((p,len(r)//2))
print(len(H), collections.Counter(n for _,n in H).most_common(8))
L=[];W=[];F=[]
for p,n in H:
  q=p.minimum_rotated_rectangle; c=list(q.exterior.coords) if q.geom_type=='Polygon' else None
  if not c: continue
  a=np.hypot(c[1][0]-c[0][0],c[1][1]-c[0][1])/10;b=np.hypot(c[2][0]-c[1][0],c[2][1]-c[1][1])/10
  L.append(max(a,b));W.append(min(a,b));F.append(p.area/100/(a*b+1e-9))
for n,v in(('long',L),('wide',W),('fill',F)): print(n,np.percentile(v,[1,5,25,50,75,95,99]).round(2))
b=collections.Counter()
for p,_ in H: b[(round(p.centroid.x/2000)*200,round(-p.centroid.y/2000)*200)]+=1
print(b.most_common(40))
print('--- share of frames in lawns')
S=[]
for i,a in enumerate(d):
  if a['c']!='grass' or len(a['r'])<2: continue
  P=[shapely.Polygon(list(zip(r[::2],r[1::2]))) for r in a['r']]
  if not cem.contains(P[0].centroid): continue
  h=[p for p in P[1:] if p.area<6000 and len(p.exterior.coords)==5]
  if h: S.append((sum(p.area for p in h)/P[0].area,len(h),i,round(P[0].area/100),[round(v/10) for v in P[0].centroid.coords[0]]))
S.sort()
print(len(S)); 
for s in S[::6]: print(round(s[0],2),*s[1:])
