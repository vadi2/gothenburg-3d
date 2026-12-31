# keepnear.py <committed> <rerun> <out> x0 z0 x1 z1: takes from the rerun only what lies in the box
import sys
a,b,o=sys.argv[1:4]; B=list(map(float,sys.argv[4:8]))
import json
A=open(a).read().split('\n'); N=open(b).read().split('\n')
st=lambda l:l.rstrip(',')
def near(l):
    if not l.startswith('{"r"'): return False
    r=json.loads(st(l))['r'][0]; X=[v/10 for v in r[::2]]; Z=[-v/10 for v in r[1::2]]
    return min(X)<B[2] and max(X)>B[0] and min(Z)<B[3] and max(Z)>B[1]
sa=set(map(st,A)); sn=set(map(st,N))
gone=[l for l in A if near(l) and st(l) not in sn]; new=[l for l in N if near(l) and st(l) not in sa]
print(len(gone),'gone',len(new),'new'); [print('-',l[-60:]) for l in gone]; [print('+',l[-60:]) for l in new]
at=A.index(gone[0]) if gone else next(i for i,l in enumerate(A) if near(l))
out=[]
for i,l in enumerate(A):
    if i==at: out+=[st(n)+',' for n in new]
    if l not in gone: out.append(l)
open(o,'w').write('\n'.join(out)); json.load(open(o))
