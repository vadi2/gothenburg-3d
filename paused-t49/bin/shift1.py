import sys,json,collections
sys.path.insert(0,'/home/user/gothenburg-3d/pipeline')
from cycle_paths import Lines,line_of,marks
K=json.load(open('data-raw/kerbs.json'));S=json.load(open('/tmp/claude-0/s/646766523543/scratchpad/roads1.json'))['segments']
E=Lines([line_of(g) for c,_,g in K]);codes=[c for c,_,_ in K]
H=collections.Counter();D=collections.Counter();tot=0;by=[]
for i,s in enumerate(S):
    if s['t']!='road' or s['c']!='cycleway' or s.get('br') or s.get('tu') or s.get('lv'): continue
    l=line_of(s['p'],.1);w=s.get('w',26)/10;M=marks(l);L=l.length/max(1,len(M));sh=[]
    for m in M:
        tot+=L;a,b=E.beside(m,1,6),E.beside(m,-1,6)
        if a is None or b is None: H['one' if a or b else 'none']+=L;continue
        d=a+b-w
        k='same width' if abs(d)<=.6 else 'narrower' if d<0 else 'wider<2' if d<2 else 'wider'
        H[k]+=L
        if k=='same width': D[min(5,int(abs(a-b)/2/.3))]+=L;sh.append((a-b)/2)
    if len(sh)>=.4*len(M):
        sh.sort();o=sh[len(sh)//2]
        if abs(o)>.4: by.append((l.length*abs(o),i,round(o,1),round(l.length),round(l.centroid.x),round(-l.centroid.y),w,s.get('f')))
print(round(tot),{k:round(v) for k,v in H.items()});print('shift/.3m',{k:round(v) for k,v in sorted(D.items())})
print(len(by),sum(b[3] for b in by));[print(*b[1:]) for b in sorted(by,reverse=True)[:25]]
