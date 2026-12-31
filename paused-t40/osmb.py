import sys,math
import xml.etree.ElementTree as E
x0,x1,z0,z1=map(float,sys.argv[1:5]);LA=111320.;LO=111320*math.cos(math.radians(57.7072))
seen=set()
for f in ['dl/osm/m.osm','dl/osm/m2.osm']:
    t=E.parse(f).getroot()
    N={n.get('id'):((float(n.get('lon'))-11.9668)*LO,(57.7072-float(n.get('lat')))*LA) for n in t.iter('node')}
    W={}
    for w in t.iter('way'):
        W[w.get('id')]=[N[d.get('ref')] for d in w.iter('nd') if d.get('ref') in N]
        g={a.get('k'):a.get('v') for a in w.iter('tag')}
        p=W[w.get('id')]
        if ('building' in g or 'building:part' in g) and p:
            mx=sum(a for a,b in p)/len(p);mz=sum(b for a,b in p)/len(p)
            if x0<mx<x1 and z0<mz<z1 and w.get('id') not in seen:
                seen.add(w.get('id'));print('way',w.get('id'),g,[(round(a,1),round(b,1)) for a,b in p])
    for r in t.iter('relation'):
        g={a.get('k'):a.get('v') for a in r.iter('tag')}
        if 'building' in g or 'building:part' in g:
            ms=[(m.get('role'),W.get(m.get('ref'))) for m in r.iter('member')]
            p=[q for _,m in ms if m for q in m]
            if not p or r.get('id') in seen: continue
            mx=sum(a for a,b in p)/len(p);mz=sum(b for a,b in p)/len(p)
            if x0<mx<x1 and z0<mz<z1:
                seen.add(r.get('id'));print('rel',r.get('id'),g)
                for a,m in ms: print('   ',a,m and [(round(a,1),round(b,1)) for a,b in m])
