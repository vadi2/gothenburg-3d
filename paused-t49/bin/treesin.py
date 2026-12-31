import json,collections
from shapely.geometry import LineString,Point
from shapely import STRtree
S='/tmp/claude-0/s/646766523543/scratchpad/'
R=lambda n:json.load(open(S+n+'/public/data/roads.json'))['segments']
T=json.load(open(S+'next/public/data/trees.json'))['trees'];P=[Point(x/10,y/10) for v in T.values() for x,y in zip(v[::2],v[1::2])];t=STRtree(P)
o,w=R('riders'),R('next');k=lambda s:(s['c'],tuple(s['p']),s.get('w'));O,W=set(map(k,o)),set(map(k,w))
def hit(ss):
    r=collections.defaultdict(set)
    for s in ss:
        if s['t']!='road' or s['c'] in('footway','path','steps') or not s.get('w') or len(s['p'])<4: continue
        l=LineString([(x/10,y/10) for x,y in zip(s['p'][::2],s['p'][1::2])])
        for i in t.query(l.buffer(s['w']/20+.1),predicate='intersects'): r[i].add((s['c'],s.get('n')))
    return r
a,b=hit([s for s in o if k(s) not in W]),hit([s for s in w if k(s) not in O]);al=hit(o)
print('under moved ways before',len(a),'after',len(b))
new=[i for i in b if i not in al];wl=hit(w);gone=[i for i in a if i not in wl]
print('new',len(new),'gone',len(gone))
g=collections.defaultdict(list)
for i in new: g[next(iter(sorted(b[i],key=str)))].append((round(P[i].x),round(-P[i].y)))
for q,v in sorted(g.items(),key=lambda z:-len(z[1])): print(q,len(v),v[:5])
