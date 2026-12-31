# ov.py worktree out x,z,half : photo 2025 plain | with the game's paths (cyan) and landuse outlines (red)
import sys,json
sys.argv,(tree,out,p)=sys.argv[:1],sys.argv[1:4]
src=open('/tmp/claude-0/s/955136484480/scratchpad/g5.py').read().split('P=[')[0]; exec(src)
P=tuple(map(float,p.split(','))); x,z,h=P
im=one(('orto_2025',P)); b=im.copy(); D=ImageDraw.Draw(b); f=lambda X,Y:((X/10-x+h)*350/h,(-Y/10-z+h)*350/h)
def ring(r,c,w):
    q=[f(*v) for v in zip(r[::2],r[1::2])]
    if any(0<u<700 and 0<v<700 for u,v in q): D.line(q,fill=c,width=w); return q
for a in json.load(open(tree+'/public/data/landuse.json'))['landuse']:
    for r in a['r']: ring(r+r[:2],'red',1)
for i,s in enumerate(json.load(open(tree+'/public/data/roads.json'))['segments']):
    q=ring(s['p'],'cyan',2)
    if q: D.text(q[len(q)//2],str(i),fill='white')
o=Image.new('RGB',(1400,700)); o.paste(im,(0,0)); o.paste(b,(700,0)); o.save(out,quality=90)
