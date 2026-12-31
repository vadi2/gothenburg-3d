import json,math,collections
D=json.load(open('/tmp/claude-0/s/646766523543/scratchpad/osm/all.json'))['elements']
MO=111320*math.cos(math.radians(57.7072));T=0
for e in D:
  t=e.get('tags',{})
  if e['type']!='way': continue
  L={k:v for k,v in t.items() if 'cycleway' in k and k!='highway'}
  if any(v in('lane','shared_lane') for k,v in L.items() if k in('cycleway','cycleway:left','cycleway:right','cycleway:both')):
    g=[((q['lon']-11.9668)*MO,-(q['lat']-57.7072)*111320) for q in e['geometry'] if q]
    n=sum(math.dist(a,b) for a,b in zip(g,g[1:]));T+=n
    m=g[len(g)//2]
    print(e['id'],t.get('name'),t.get('highway'),'ow',t.get('oneway'),'lanes',t.get('lanes'),'w',t.get('width'),f'{n:.0f}m',f'{m[0]:.0f},{m[1]:.0f}',{k.replace('cycleway','c'):v for k,v in L.items() if v!='no'})
print(T)
