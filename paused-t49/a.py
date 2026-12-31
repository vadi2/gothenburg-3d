import json,math,difflib,collections
o=json.load(open('old.json'));n=json.load(open('new.json'))
print([k for k in o if o[k]!=n.get(k)], len(o['segments']),len(n['segments']))
K=lambda s:json.dumps(s,separators=(',',':'),sort_keys=True)
A=[K(s) for s in o['segments']];B=[K(s) for s in n['segments']]
P=lambda s:list(zip(s['p'][::2],s['p'][1::2]))
def d(t):return '(%.1f, %.1f)'%(t[0]/10,-t[1]/10)
at=collections.defaultdict(list)
for i,s in enumerate(o['segments']):
  for p in P(s): at[p].append(i)
nat=collections.defaultdict(list)
for i,s in enumerate(n['segments']):
  for p in P(s): nat[p].append(i)
for tag,i1,i2,j1,j2 in difflib.SequenceMatcher(None,A,B,autojunk=False).get_opcodes() if len(A)<0 else []:pass
# lines align by index except splits/appends
import sys
i=j=0
for k in range(max(len(A),len(B))):
  if k<len(A) and k<len(B) and A[k]==B[k]: continue
  s=o['segments'][k] if k<len(A) else None;t=n['segments'][k] if k<len(B) else None
  print('---',k)
  if s and t:
    print(s['t'],s['c'],s.get('n'),d(P(s)[0]),d(P(s)[-1]))
    print({x:(s.get(x),t.get(x)) for x in set(s)|set(t) if x!='p' and s.get(x)!=t.get(x)})
    a,b=set(P(s)),set(P(t))
    if a!=b: print(' gone',[ (d(p),len(at[p]),len(nat[p])) for p in P(s) if p not in b]); print(' new',[(d(p),len(nat[p])) for p in P(t) if p not in a])
  else: print('ADDED' if t else 'DROPPED',{x:v for x,v in (t or s).items() if x!='p'},[d(p) for p in P(t or s)])
