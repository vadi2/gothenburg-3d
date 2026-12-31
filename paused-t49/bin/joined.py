"""joined.py roads.json idx... : what else has a point of these lines"""
import json,sys
R=json.load(open(sys.argv[1]))['segments']
P={}
for i,s in enumerate(R):
    p=s.get('p')
    if not p or not isinstance(p[0],(int,float)): continue
    for j in range(0,len(p)-1,2): P.setdefault((p[j],p[j+1]),[]).append((i,j//2,len(p)//2))
for i in sys.argv[2:]:
    s=R[int(i)];p=s['p'];print(i,s['c'],s.get('n'),s.get('w'))
    for j in range(0,len(p),2):
        o=[(a,R[a]['c'],R[a].get('n','')[:12],R[a].get('w'),'end' if b in(0,n-1) else 'mid') for a,b,n in P[(p[j],p[j+1])] if a!=int(i)]
        if o: print('  ',(p[j]/10,-p[j+1]/10),o)
