import math,sys,re,xml.etree.ElementTree as E
LA=111320.;LO=LA*math.cos(math.radians(57.7072));R={}
for f in('dl/osm/m.osm','dl/osm/m2.osm'):
  r=E.parse(f).getroot();N={n.get('id'):(float(n.get('lon')),float(n.get('lat'))) for n in r.iter('node')}
  for e in r:
    if e.tag not in('node','way'): continue
    t={x.get('k'):x.get('v') for x in e.iter('tag')}
    if 'addr:street' not in t: continue
    p=[N[e.get('id')]] if e.tag=='node' else [N[x.get('ref')] for x in e.iter('nd')]
    x=sum(q[0] for q in p)/len(p);y=sum(q[1] for q in p)/len(p)
    R.setdefault((t['addr:street'],t.get('addr:housenumber','?')),set()).add((round((x-11.9668)*LO),round((57.7072-y)*LA)))
p=''
for k in sorted(R,key=lambda k:(k[0],int((re.findall(r'\d+',k[1])+['0'])[0]))):
  if re.search(sys.argv[1],k[0]):
    if k[0]!=p: print('\n'+k[0],end=': ');p=k[0]
    print(k[1],*['(%d,%d)'%q for q in sorted(R[k])[:2]],end='; ')
