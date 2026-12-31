import sys,json,math
sys.argv,(out,p)=sys.argv[:1],sys.argv[1:3]
exec(open('/tmp/claude-0/s/955136484480/scratchpad/g5.py').read().split('P=[')[0])
P=tuple(map(float,p.split(',')));x,z,h=P
im=one(('orto_2025',P)).resize((1000,1000)); D=ImageDraw.Draw(im); f=lambda X,Z:((X-x+h)*500/h,(Z-z+h)*500/h)
def ring(r,c): D.line([f(X/10,-Y/10) for X,Y in zip(r[::2]+r[:1],r[1::2]+r[1:2])],fill=c,width=1)
for a in json.load(open('public/data/landuse.json'))['landuse']:
    if len(a['r'])>1 and a['c']=='grass':
        for r in a['r'][1:]: ring(r,'yellow')
v=json.load(open('public/data/graves-seen.json'))['graves']
for i in range(0,len(v),5):
    X,Y,L,W,t=v[i:i+5]; s,c=math.sin(math.radians(t)),math.cos(math.radians(t))
    ring([q for a,b in((-1,-1),(1,-1),(1,1),(-1,1)) for q in (X+c*a*L/2-s*b*W/2,Y+s*a*L/2+c*b*W/2)],'red')
im.save(out,quality=90)
