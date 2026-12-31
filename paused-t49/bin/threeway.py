import json,collections
L=lambda n:json.load(open(f'/tmp/claude-0/s/646766523543/scratchpad/{n}.json'))['segments']
b,mi,ma,o=L('base-roads'),L('mine-roads'),L('main-roads'),L('once')
print(len(b),len(mi),len(ma),len(o))
key=lambda s:json.dumps(s,sort_keys=True)
def d(x,y):
    a=collections.Counter(map(key,x));c=collections.Counter(map(key,y));return a-c,c-a
r1,a1=d(b,mi);r2,a2=d(ma,o);print('mine vs base',sum(r1.values()),sum(a1.values()),'| result vs main',sum(r2.values()),sum(a2.values()))
print('removed differs',sum((r1-r2).values()),sum((r2-r1).values()),'added differs',sum((a1-a2).values()),sum((a2-a1).values()))
for k in list((a1-a2))[:6]:print('only mine',k[:300])
for k in list((a2-a1))[:6]:print('only now',k[:300])
