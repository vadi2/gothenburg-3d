import json,sys,copy
sys.dont_write_bytecode=True
sys.path[:0]=['../r9/pipeline','.']
import seen_streets as S, seen_old as O, calm_paths as C
o=json.load(open('old.json'))['segments'];n=json.load(open('new.json'))['segments']
P=lambda s:[(a/10,-b/10) for a,b in zip(s['p'][::2],s['p'][1::2])]
def show(x,y):
  for a,b in zip(x,y):
    if a!=b: print('  ',a['c'],a.get('n'),P(a)[0],P(a)[-1],'gone',[p for p in P(a) if p not in P(b)],'new',[p for p in P(b) if p not in P(a)],{k:(a.get(k),b.get(k)) for k in set(a)|set(b) if k!='p' and a.get(k)!=b.get(k)})
x=copy.deepcopy(o);print('OLD script on main',O.fix(x));show(o,x)
y=copy.deepcopy(n);print('NEW on HEAD',S.fix(y));show(n,y)
z=copy.deepcopy(y);print('third',S.fix(z));show(y,z)
z=copy.deepcopy(y);C.fix(z);print('fix then calm vs HEAD',z==n);show(n,z)
x=copy.deepcopy(o);S.fix(x);C.fix(x);print('main+fix+calm vs HEAD',x==n);show(n,x)
# per entry
