import json,sys
W=sys.argv[1]
B=json.load(open(W+'/public/data/buildings.json')); 
L=B if isinstance(B,list) else B.get('b') or B.get('buildings')
R=json.load(open(W+'/public/data/roofs.json'))
def ins(r,x,y):
    c=False;n=len(r)//2
    for i in range(n):
        x1,y1=r[2*i],r[2*i+1];x2,y2=r[(2*i+2)%len(r)],r[(2*i+3)%len(r)]
        if (y1>y)!=(y2>y) and x<(x2-x1)*(y-y1)/(y2-y1)+x1:c=not c
    return c
for a in sys.argv[2:]:
    x,z=map(float,a.split(','))
    for i,b in enumerate(L):
        if ins(b['r'][0],x*10,-z*10):
            print(a,i,{k:v for k,v in b.items() if k!='r'},'corner',b['r'][0][:2],len(b['r'][0])//2,'courts',[ [q/10 for q in c] for c in b['r'][1:]])
print(type(R), (list(R)[:5] if not isinstance(R,list) else R[:2]))
