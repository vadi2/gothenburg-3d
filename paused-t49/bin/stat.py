import json,math,collections
O=(11.9668,57.7072);ML=111320.0;MX=ML*math.cos(math.radians(O[1]))
d=json.load(open('/tmp/claude-0/s/646766523543/scratchpad/osm/all.json'))['elements']
def pts(e): return [((g['lon']-O[0])*MX,-(g['lat']-O[1])*ML) for g in e['geometry'] if g]
def ln(p): return sum(math.dist(a,b) for a,b in zip(p,p[1:]))/1000
W=[e for e in d if e['type']=='way']; c=collections.Counter()
def kind(t):
    h=t['highway']
    if h=='cycleway' or (h in('path','footway','pedestrian','track','service') and t.get('bicycle')=='designated'): return 'bike:'+h+(':seg' if t.get('segregated')=='yes' else '')
    if t.get('cyclestreet')=='yes' or t.get('bicycle_road')=='yes': return 'cyclestreet'
    if any(k.startswith('cycleway') and v in('lane','track','opposite_lane','opposite_track','shared_lane') for k,v in t.items()): return 'lane'
    return None
tags=collections.defaultdict(collections.Counter)
for w in W:
    k=kind(w['tags']); 
    if not k: continue
    L=ln(pts(w)); c[k]+=L
    if k.startswith('bike'):
        for q in('surface','cycleway:surface','width','cycleway:width','lit','oneway:bicycle','oneway','segregated','traffic_sign','colour','surface:colour','cycleway:surface:colour','tunnel','bridge','crossing','footway','cycleway','incline','tactile_paving'):
            if q in w['tags']: tags[q][w['tags'][q]]+=L
print({k:round(v,1) for k,v in c.most_common()}, 'sum bike',round(sum(v for k,v in c.items() if k.startswith('bike')),1))
for q,v in tags.items(): print(' ',q,round(sum(v.values()),1),[(a[:30],round(b,1)) for a,b in v.most_common(9)])
for r in d:
    if r['type']=='relation': print(r['id'],{k:v for k,v in r['tags'].items() if k in('name','ref','network','colour','from','to')},len(r['members']))
x=collections.Counter()
for n in d:
    if n['type']=='node':
        t=n['tags']; x[(t.get('crossing'),t.get('crossing:markings'),t.get('bicycle'))]+=1
print(x.most_common(14))
