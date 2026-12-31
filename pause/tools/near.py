import sys,json
x0,z0,x1,z1=map(float,sys.argv[1].split(','))
def inb(p):
    return [q for q in ((p[i]/10,-p[i+1]/10) for i in range(0,len(p)-1,2)) if x0<=q[0]<=x1 and z0<=q[1]<=z1]
def flat(r): return r if isinstance(r[0],(int,float)) else r[0]
L=json.load(open('public/data/landuse.json'))
print('landuse keys', L.keys() if isinstance(L,dict) else '')
for key,ls in (L.items() if isinstance(L,dict) else [('',L)]):
    if not isinstance(ls,list): continue
    for i,l in enumerate(ls):
        r=l.get('r') if isinstance(l,dict) else None
        if r and inb(flat(r)): print(key,i,{k:v for k,v in l.items() if k!='r'},len(flat(r))//2, inb(flat(r))[:5])
for i,s in enumerate(json.load(open('public/data/roads.json'))['segments']):
    p=s.get('p') or s.get('pts') or []
    if i==0: print({k:str(v)[:60] for k,v in s.items()})
    if p and inb(flat(p)): print('road',i,{k:v for k,v in s.items() if k not in('p','pts')},inb(flat(p))[:4])
for k,p in json.load(open('public/data/trees.json'))['trees'].items():
    if inb(p): print('trees',k,inb(p))
