import json,collections,math
D=json.load(open('/tmp/claude-0/s/646766523543/scratchpad/osm/all.json'));E=D.get('elements') or D
P=json.load(open('/home/user/gothenburg-3d/public/data/furniture.json'))['points']['crossing']
S=json.load(open('/home/user/gothenburg-3d/public/data/roads.json'))['segments']
N=[]
ML,MO=111320,111320*math.cos(math.radians(57.7072))
for e in E:
  if e['type']=='node' and (e['tags'].get('highway')=='crossing' or 'crossing' in e['tags']): N.append(((e['lon']-11.9668)*MO,(e['lat']-57.7072)*ML,e['tags']))
print('osm crossing nodes',len(N))
g=collections.defaultdict(list)
for n in N: g[int(n[0]//10),int(n[1]//10)].append(n)
C=collections.Counter();miss=0
used=set()
for i in range(0,len(P),2):
  x,y=P[i]/10,P[i+1]/10;b=None
  for a in(-1,0,1):
    for c in(-1,0,1):
      for n in g[int(x//10)+a,int(y//10)+c]:
        d=math.hypot(n[0]-x,n[1]-y)
        if d<4 and(b is None or d<b[0]):b=(d,n)
  if not b: miss+=1;continue
  used.add(id(b[1]));C[(b[1][2].get('crossing'),b[1][2].get('crossing:markings'))]+=1
print('game',len(P)//2,'without osm node',miss,'osm not in game',len(N)-len(used))
for k,v in C.most_common(40):print(v,k)
C=collections.Counter((n[2].get('crossing'),n[2].get('crossing:markings')) for n in N if id(n) not in used)
print('not in game');[print(v,k) for k,v in C.most_common(12)]
