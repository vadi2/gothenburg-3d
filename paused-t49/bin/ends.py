import json,sys,math,collections
from shapely import STRtree,LineString,Point
R=json.load(open(sys.argv[1])); R=R if isinstance(R,list) else R.get('segments') or R.get('roads')
print(R[0])
cy=[];fo=[]
for s in R:
  p=s['p']; pts=[(p[i]/10,-p[i+1]/10) for i in range(0,len(p),2)] if not isinstance(p[0],list) else [(a/10,-b/10) for a,b in p]
  if len(pts)<2: continue
  if s.get('c')=='cycleway': cy.append((LineString(pts),s.get('w',30)/10))
  elif s.get('c') in('footway','path'): fo.append((pts,s.get('w',20)/10))
t=STRtree([c for c,_ in cy]); C=collections.Counter(); ex=collections.defaultdict(list)
for pts,w in fo:
  for a,b in((pts[0],pts[1]),(pts[-1],pts[-2])):
    P=Point(a)
    for i in t.query(P.buffer(4)):
      l,cw=cy[i]
      d=l.project(P)
      if l.distance(P)<.3 and 2<d<l.length-2:
        k=(round(a[0]/60),round(a[1]/60)); C[k]+=1; ex[k].append((round(a[0]),round(a[1]),w,cw)); break
print(sum(C.values()))
for k,n in C.most_common(25): print(n,ex[k][:5])
