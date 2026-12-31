import sys,json
sys.argv,(out,p)=sys.argv[:1],sys.argv[1:3]
exec(open('/tmp/claude-0/s/955136484480/scratchpad/g5.py').read().replace("width=700'","width=1000'").replace("height=700'","height=1000'").replace('(700,700)','(1000,1000)').replace('*350/h','*500/h').split('P=[')[0])
P=tuple(map(float,p.split(',')));x,z,h=P
im=one(('orto_2025',P)); D=ImageDraw.Draw(im); f=lambda X,Z:((X-x+h)*500/h,(Z-z+h)*500/h)
C=dict(pine='red',spruce='red',birch='white',oak='orange',old='magenta')
d=json.load(open('public/data/trees.json'))
for k,v in d['trees'].items():
    for X,Y in zip(v[::2],v[1::2]):
        if abs(X/10-x)<h and abs(-Y/10-z)<h: u,w=f(X/10,-Y/10); D.ellipse((u-5,w-5,u+5,w+5),outline=C.get(k,'cyan'),width=2); D.text((u+6,w-5),k[:4],fill='white')
for k,c in(('woods','lime'),('groves','lime')):
    for a in d[k]:
        for r in a['r']: D.line([f(X/10,-Y/10) for X,Y in zip(r[::2]+r[:1],r[1::2]+r[1:2])],fill=c,width=1)
for s in json.load(open('public/data/roads.json'))['segments']:
    q=[f(X/10,-Y/10) for X,Y in zip(s['p'][::2],s['p'][1::2])]
    if any(0<u<1000 and 0<v<1000 for u,v in q): D.line(q,fill='yellow',width=1)
im.save(out,quality=90)
