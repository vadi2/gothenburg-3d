import sys,json;P='/tmp/claude-0/s/646766523543/scratchpad/next/pipeline';sys.path.insert(0,P)
import streets_off_paths as S,kerbs_by_paths as K
from cycle_paths import Lines,line_of,marks
from street_widths import beyond,REACH,USUAL,rings
segs=json.load(open('/tmp/claude-0/s/646766523543/scratchpad/rb.json'))['segments'];kerbs=json.load(open('/home/user/gothenburg-3d/data-raw/kerbs.json'))
L=Lines([line_of(g) for c,_,g in kerbs if str(c) in K.EDGES]);path=K.path_edges(segs)
st=Lines([line_of(s['p'],.1) for s in segs if s['t']=='road' and s['c'] in USUAL and not s.get('tu')])
off=S.wishes(segs,kerbs,[])
for k in map(int,sys.argv[1:]):
  s=segs[k];print(k,{a:b for a,b in s.items() if a!='p'});l=line_of(s['p'],.1);at=marks(l);o=off.get(k,[(0,0)]*len(at))
  for i in range(0,len(at),max(1,len(at)//14)):
    m=at[i];r=lambda v:None if v is None else round(v,1)
    print((round(m[0]),round(-m[1])),*[('path',r(path(m,d)),'kerb',r(L.beside(m,d,REACH)),'street',r(beyond(st,m,d))) for d in(1,-1)],'shift',round(o[i][1],2))
