import json,sys,statistics as st
sys.dont_write_bytecode=True;sys.path.insert(0,'/tmp/claude-0/s/646766523543/scratchpad/r3/pipeline')
import whole_paths as W
from cycle_paths import line_of
from shapely import STRtree
R=json.load(open('/tmp/claude-0/s/646766523543/scratchpad/r3/public/data/roads.json'))['segments']
K=json.load(open('/home/user/gothenburg-3d/data-raw/kerbs.json'))
E=[(line_of(g),str(c).startswith(W.PATH)) for c,_,g in K if str(c).startswith((W.PATH,*W.KERBS))];T=STRtree([l for l,_ in E]);n=0
for i,s in enumerate(R):
  if s['t']!='road' or s['c']!='cycleway' or s.get('f',0)<2 or s.get('wk') or not s.get('w') or s.get('br') or s.get('tu'): continue
  l=line_of(s['p'],.1)
  if l.length<30: continue
  to=W.side(s);line,at,rows,_=W.looked_at(s,E,T);v=[]
  for r in rows:
    e=W.edges_at(r,E,T,to);b=[x for x in e if x[0]<0];a=[x for x in e if x[0]>=0]
    if a and b and (a[0][1] or b[-1][1]): v.append((b[-1][0],a[0][0]))
  if len(v)<len(rows)*.4: continue
  lo,hi=st.median(x for x,_ in v),st.median(y for _,y in v);w=s['w']/10
  if hi-lo>w+.6:
    p=l.interpolate(.5,normalized=True);n+=l.length;print(i,(round(p.x),round(-p.y)),'len',round(l.length),'w',w,'edges %.1f..%.1f = %.1f'%(lo,hi,hi-lo),f'{len(v)}/{len(rows)}','s',s.get('s'))
print(round(n))
