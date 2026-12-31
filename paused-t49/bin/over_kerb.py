import sys,json;sys.path.insert(0,'/tmp/claude-0/s/646766523543/scratchpad/next/pipeline')
import kerbs_by_paths as K, streets_off_paths as S
from cycle_paths import Lines,line_of
from shapely.geometry import LineString
from shapely import STRtree
R='/tmp/claude-0/s/646766523543/scratchpad/'
kk=json.load(open('/home/user/gothenburg-3d/data-raw/kerbs.json'))
kl=Lines([line_of(g) for c,_,g in kk if str(c) in K.EDGES])
rows=json.load(open(R+'next/public/data/bays.json'))['rows']
def look(p):
    segs=json.load(open(p))['segments'];out={}
    ss=[s for s in segs if s['t']=='road' and s['c'] in S.USUAL and s.get('w') and not K.above(s) and len(s['p'])>3]
    n={}
    for s in ss:
        l=line_of(s['p'],.1)
        if l.length<20: continue
        key=(s.get('n'),s['c']);
        for m in K.marks(l):
            d=kl.beside(m,1,9),kl.beside(m,-1,9);h=s['w']/20
            o=[h-x for x in d if x and x>1 and h-x>.5]
            if o: n.setdefault(key,[]).append((round(m[0]),round(-m[1]),round(max(o),1)))
    lines=[line_of(s['p'],.1).buffer(s['w']/20,cap_style='flat') for s in ss];t=STRtree(lines);b={}
    for i,r in enumerate(rows):
        q=LineString([(r[0]/10,r[1]/10),(r[2]/10+.01,r[3]/10)]).buffer(1);b[i]=sum(lines[j].intersection(q).area for j in t.query(q))
    return n,b
a,ab=look(R+'riders/public/data/roads.json');b,bb=look(R+'next/public/data/roads.json')
c=lambda n:sum(map(len,n.values()))
print('places over a kerb',c(a),c(b))
for k in sorted(b,key=lambda k:-(len(b[k])-len(a.get(k,[]))))[:14]: print(k,len(a.get(k,[])),len(b[k]),[x for x in b[k] if x not in a.get(k,[])][:4])
print([(i,rows[i][:2],round(ab[i]),round(bb[i])) for i in rows and sorted(ab,key=lambda i:ab[i]-bb[i])[:8]])
