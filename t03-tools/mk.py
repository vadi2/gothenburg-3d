import json,math,random,collections
P='/tmp/claude-0/s/598194872503/scratchpad/';random.seed(7)
W={'Linnéplatsen':4,'Slottsskogsgatan':8,'Dag Hammarskjöldsleden':4,'Majorsgatan':4,'Karl Johansgatan':10,'Allmänna Vägen':6,'Mariagatan':5,'Mariaplan':4,'Ekedalsgatan':4,'Såggatan':4,'Oljekvarnsgatan':0,'Godhemsgatan':3,'Kungsladugårdsgatan':6,'Stigbergstorget':4,'Stigbergsliden':4,'Bangatan':5,'Andra Långgatan':5,'Tredje Långgatan':4,'Fjärde Långgatan':3,'Masthuggstorget':4,'Fjällgatan':4,'Övre Husargatan':5,'Brunnsgatan':4,'Nilssonsberg':0,'Västergatan':3,'Föreningsgatan':5,'Prinsgatan':4,'Nordhemsgatan':3,'Olivedalsgatan':4,'Carl Grimbergsgatan':4,'Amiralitetsgatan':3,'Djurgårdsgatan':3,'Första Långgatan':3,'Emigrantvägen':2}
pts=collections.defaultdict(list)
for s in json.load(open('public/data/roads.json'))['segments']:
  n=s.get('n')
  if n not in W or s['c'] in('footway','steps'): continue
  p=s['p']
  for i in range(0,len(p)-2,2):
    ax,ay,bx,by=[v/10 for v in p[i:i+4]];L=math.hypot(bx-ax,by-ay)
    for k in range(int(L//12)+1):
      t=min(1,k*12/L) if L else 0;x=ax+(bx-ax)*t;z=-(ay+(by-ay)*t)
      if -3700<x<1400 and 100<z<3500: pts[n].append((x,z,math.degrees(math.atan2(bx-ax,by-ay)),s['c']))
out=[]
for n,k in W.items():
  c=pts[n];random.shuffle(c);got=[]
  for x,z,d,cl in c:
    if len(got)>=k: break
    if all(math.hypot(x-a['x'],z-a['z'])>45 for a in out): 
      a=dict(x=round(x,1),z=round(z,1),deg=round((d+random.choice([0,180,40,-40,140,-140]))%360),n=n,c=cl,d=n);out.append(a);got.append(a)
  print(n,len(c),len(got))
json.dump(out,open(P+'n2.json','w'));print(len(out))
