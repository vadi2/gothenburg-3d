import json,sys,copy,math
sys.dont_write_bytecode=True
sys.path[:0]=['../r9/pipeline']
import seen_streets as S, kerbs_by_paths as K, street_parts as SP, streets_off_paths as SO, calm_paths as C, lay_bys as LB, street_widths as SW
from cycle_paths import read
import pathlib
layout=read(pathlib.Path('/home/user/gothenburg-3d/data-raw'))
D='../r9/public/data/'
b=json.load(open(D+'buildings.json'))['buildings'];w=json.load(open(D+'water.json'))['water'];rows=json.load(open(D+'bays.json'))['rows']
solid=SW.rings(b,w)
n=json.load(open('new.json'))['segments'];o=json.load(open('old.json'))['segments']
P=lambda s:[(a/10,-b/10) for a,b in zip(s['p'][::2],s['p'][1::2])]
chg=[i for i,s in enumerate(n) if i>=len(o) or s!=o[i]]
def rep(t,segs,ref):
  print('==',t,'segments',len(segs))
  for r in [s for s in ref]:
    pass
x=copy.deepcopy(n);S.fix(x);ids=[x[i] for i in chg];snap=[copy.deepcopy(s) for s in ids]
def chk(t):
  global snap
  print('==',t,flush=True)
  have={id(s) for s in x}
  for k,(a,s) in enumerate(zip(snap,ids)):
    if id(s) not in have:
      if a: print('  REMOVED',a['c'],a.get('n'),P(a)[0],P(a)[-1])
      snap[k]=None;continue
    if a!=s: print('  ',a['c'],a.get('n'),P(a)[0],P(a)[-1],'gone',[p for p in P(a) if p not in P(s)],'new',[p for p in P(s) if p not in P(a)],{q:(a.get(q),s.get(q)) for q in set(a)|set(s) if q!='p' and a.get(q)!=s.get(q)})
    if s is not None: snap[k]=copy.deepcopy(s)
K.fix(x,layout[1],solid);chk('kerbs_by_paths')
SP.fix(x,layout[1],solid);chk('street_parts')
nb=[s for s in x if s['c']!='layby']
for lab,seg in (('with all bays',x),('fresh build: only the two',[s for s in x if s['c']!='layby' or id(s) in {id(q) for q in ids}]),('fresh, none',nb)):
  r=SO.wishes(seg,layout[1],solid,rows);print(lab,len(r),sum(abs(v) for q in r.values() for _,v in q), {(seg[k].get('n'),P(seg[k])[0]) for k in r} if len(r)<15 else '')
SO.fix(x,layout[1],solid,rows);chk('streets_off_paths')
SO.paths_out(x,layout[1],b,{});chk('paths_out')
C.fix(x);chk('calm')
out=LB.fix(x,layout[1],solid,rows);chk('lay_bys')
print(len(out),[ (P(s)[0],P(s)[-1],s['w']) for s in out if (s.get('n')or'')=='Viktor Rydbergsgatan'])
