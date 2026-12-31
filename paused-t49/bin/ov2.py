"""ov2.py x z size k out: edges of streets (white) and cycle paths (red), survey's kerbs (yellow 3066, orange 3067/8, magenta 3072, cyan 3071) over the photo"""
import sys,json;sys.path.insert(0,'/tmp/claude-0/s/646766523543/scratchpad/bin')
from orto import photo
from PIL import ImageDraw
from shapely.geometry import LineString
S='/tmp/claude-0/s/646766523543/scratchpad/'
x,z,sz,k=map(float,sys.argv[1:5]);X0,Z0,X1,Z1=x-sz/2,z-sz/2,x+sz/2,z+sz/2
r=photo(X0,Z0,X1,Z1,k);r=(r[0] if isinstance(r,tuple) else r).convert('RGB');d=ImageDraw.Draw(r)
f=lambda q:[((a-X0)*k,(b-Z0)*k) for a,b in q]
near=lambda q:any(X0-20<a<X1+20 and Z0-20<b<Z1+20 for a,b in q)
C={'3066':'yellow','3067':'orange','3068':'orange','3071':'cyan','3072':'magenta'}
for c,st,l in json.load(open('/home/user/gothenburg-3d/data-raw/kerbs.json')):
  q=[(l[i],-l[i+1]) for i in range(0,len(l),2)]
  if near(q): d.line(f(q),fill=C.get(str(c),'lime'),width=1)
for i,s in enumerate(json.load(open(S+''+__import__('os').environ.get('W','riders')+'/public/data/roads.json'))['segments']):
  q=[(a/10,-b/10) for a,b in zip(s['p'][::2],s['p'][1::2])]
  if s['t']!='road' or not near(q) or s['c'] in('steps','service'): continue
  w=(s.get('w') or 30)/20;col='red' if s['c']=='cycleway' else 'deepskyblue' if s['c'] in('footway','path') else 'white'
  for o in(w,-w):
    g=LineString(q).parallel_offset(abs(o),'left' if o>0 else 'right')
    for p in getattr(g,'geoms',[g]):
      if len(p.coords)>1: d.line(f(p.coords),fill=col,width=1)
r.save(sys.argv[5])
