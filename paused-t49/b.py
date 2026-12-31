import json,sys,math,copy
sys.dont_write_bytecode=True
sys.path.insert(0,'../r9/pipeline')
import seen_streets as S
o=json.load(open('old.json'))['segments'];n=json.load(open('new.json'))['segments']
x=copy.deepcopy(o);print('fix on old',S.fix(x));print('equal to HEAD',x==n)
if x!=n: print(len(x),len(n),[ (a,b) for a,b in zip(x,n) if a!=b][:5])
y=copy.deepcopy(n);print('fix on HEAD',S.fix(y),y==n)
f=json.load(open('../r9/public/data/furniture.json'))
P=lambda s:list(zip(s['p'][::2],s['p'][1::2]))
gone=set(p for s in o if s['t']=='road' for p in P(s))-set(p for s in n if s['t']=='road' for p in P(s))
new=[p for s in n for p in P(s)]
for k,v in f['points'].items():
  for q in zip(v[::2],v[1::2]):
    g=min(gone,key=lambda p:math.dist(p,q))
    if math.dist(g,q)<=6: print(k,(q[0]/10,-q[1]/10),'by gone',(g[0]/10,-g[1]/10),'nearest new pt',round(min(math.dist(p,q) for p in new)/10,2))
ats={}
for s in S.SEEN:
  for a,b in s.get('at',{}).items():
    if ats.setdefault(a,b)!=b: print('conflict',a,ats[a],b)
