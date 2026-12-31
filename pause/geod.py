import json,sys
from collections import defaultdict
q=sys.argv[1];a,b=[json.load(open(f'geod-{x}-{q}.json')) for x in sys.argv[2:4]]
for n in a:
    A,B=defaultdict(list),defaultdict(list)
    for D,S in((A,a),(B,b)):
        for k,*r in S[n]: D[k].append(r)
    same=0;worst=[0,0,0];odd=[]
    for k in A:
        key=lambda r:[round(v or 0,1) for v in r[2]]
        for r,s in zip(sorted(A[k],key=key),sorted(B.get(k,[]),key=key)):
            same+=1
            for i in range(3):
                e=max([0 if p==t else 9 if None in(p,t) else abs(p-t) for p,t in zip(r[i],s[i])] or [0])
                if e>(1e-9 if i<2 else 3e-4): odd.append((k[:50],i,round(e,5)))
                else: worst[i]=max(worst[i],e)
    only=[k[:50] for k in A if len(A[k])!=len(B.get(k,[]))]+['NEW '+k[:50] for k in B if k not in A]
    print(n,'same',same,'colour/normal/place mean off at most',worst,'odd',len(odd),odd[:12],'only one',len(only),sorted(only)[:14])
