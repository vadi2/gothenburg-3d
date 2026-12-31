import xml.etree.ElementTree as E,sys,math,collections
O=(11.9668,57.7072);ML=111320.0;MX=ML*math.cos(math.radians(O[1]))
def load(f):
    r=E.parse(f).getroot(); N={};W=[]
    for n in r.iter('node'): N[n.get('id')]=((float(n.get('lon'))-O[0])*MX,-(float(n.get('lat'))-O[1])*ML,{t.get('k'):t.get('v') for t in n.iter('tag')})
    for w in r.iter('way'):
        W.append((w.get('id'),[N[d.get('ref')][:2] for d in w.iter('nd') if d.get('ref') in N],{t.get('k'):t.get('v') for t in w.iter('tag')},w.get('timestamp')))
    return N,W,r
if __name__=='__main__':
    N,W,r=load(sys.argv[1])
    for i,p,t,ts in W:
        h=t.get('highway')
        if h=='cycleway' or t.get('bicycle')=='designated' or any(k.startswith('cycleway') for k in t):
            L=sum(math.dist(a,b) for a,b in zip(p,p[1:]))
            print(i,ts[:10],h,round(L),'m',tuple(map(round,p[0])),tuple(map(round,p[-1])),{k:v for k,v in t.items() if k not in('highway','source','lit')})
