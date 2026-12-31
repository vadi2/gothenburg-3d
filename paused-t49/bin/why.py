"""why streets lie over paths: per mark, distance to the path's edge, the kerbs both sides, against w"""
import sys,json,collections,statistics as st
P='/tmp/claude-0/s/646766523543/scratchpad/next/pipeline';sys.path.insert(0,P)
import kerbs_by_paths as K
from cycle_paths import Lines,line_of,marks
segs=json.load(open(sys.argv[1]))['segments'];kerbs=json.load(open('/home/user/gothenburg-3d/data-raw/kerbs.json'))
L=Lines([line_of(g) for c,_,g in kerbs if str(c) in K.EDGES]);path=K.path_edges(segs)
cnt=collections.Counter();rows=[]
for k,s in enumerate(segs):
  if s['t']!='road' or s['c'] not in K.USUAL: continue
  line=line_of(s['p'],.1)
  if line.length<K.SHORT: continue
  why='above' if K.above(s) else 'link' if s.get('sc')=='link' else 'known' if s.get('n') in K.KNOWN else 'ring' if K.ring(s,line) else ''
  half=s.get('w',K.USUAL[s['c']]*10)/20;at=marks(line);step=line.length/len(at)
  for side in(1,-1):
    b=[path(m,side) for m in at];ov=[(m,d) for m,d in zip(at,b) if d is not None and half-d>.3]
    if not ov: continue
    near=[L.beside(m,side,9) for m,_ in ov];far=[L.beside(m,-side,14) for m,_ in ov]
    kind=why or ('both' if sum(n is not None and abs(n-d)<.6 and f is not None for n,f,(_,d) in zip(near,far,ov))>.5*len(ov) else 'near' if sum(n is not None and abs(n-d)<.6 for n,(_,d) in zip(near,ov))>.5*len(ov) else 'kerb beyond' if sum(n is not None and n>d+.6 for n,(_,d) in zip(near,ov))>.5*len(ov) else 'inside' if any(near) else 'none')
    cnt[kind]+=len(ov)*step
    r=[n+f-2*half for n,f in zip(near,far) if n and f]
    rows.append((len(ov)*step,kind,k,s.get('n'),s['c'],round(2*half,1),len(ov),len(at),'over',round(st.median(half-d for _,d in ov),1),'room-w',round(st.median(r),1) if r else None,tuple(round(v) for v in(ov[len(ov)//2][0][0],-ov[len(ov)//2][0][1]))))
print({k:round(v) for k,v in cnt.most_common()});rows.sort(key=lambda r:-r[0])
for r in rows[:int(sys.argv[2])]: print(round(r[0]),*r[1:])
