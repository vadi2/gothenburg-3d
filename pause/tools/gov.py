import sys,json,math
sys.argv,(out,p)=sys.argv[:1],sys.argv[1:3]
exec(open('/tmp/claude-0/s/955136484480/scratchpad/g5.py').read().split('P=[')[0])
P=tuple(map(float,p.split(',')));x,z,h=P
im=one(('orto_2025',P)).resize((1000,1000)); D=ImageDraw.Draw(im); f=lambda X,Z:((X-x+h)*500/h,(Z-z+h)*500/h)
d=json.load(open('/tmp/claude-0/s/955136484480/scratchpad/graves41.json'))
for g in d['graves']:
    if abs(g['x']-x)>h+4 or abs(g['z']-z)>h+4: continue
    s,c=math.sin(g['rot']),math.cos(g['rot']); col='yellow' if g.get('mapped') else 'cyan'
    if g.get('frame'):
        L,W=g['frame'];b=g['back']; q=[(g['x']+c*u+s*v,g['z']-s*u+c*v) for u,v in((-W/2,-b),(W/2,-b),(W/2,L-b),(-W/2,L-b),(-W/2,-b))]
        D.line([f(*v) for v in q],fill=col,width=1)
    a,b=f(g['x']-c*.5,g['z']+s*.5),f(g['x']+c*.5,g['z']-s*.5); D.line([a,b],fill='red',width=4)
for q in d['hedges']:
    s,c=math.sin(q['rot'])*q['len']/2,math.cos(q['rot'])*q['len']/2; D.line([f(q['x']-s,q['z']-c),f(q['x']+s,q['z']+c)],fill='lime',width=3)
im.save(out,quality=90)
