"""plan7.py roads.json out half px "x,z"... : aerial with the game's streets (white outline), cycle paths (green), measured edges (kerb red, footpath yellow, cycle cyan, other magenta)"""
import json,sys
sys.path.insert(0,'/tmp/claude-0/s/646766523543/scratchpad/bin')
from orto import photo
from PIL import Image,ImageDraw
from shapely.geometry import LineString,box
U=dict(primary=11,secondary=10,tertiary=8,residential=6,unclassified=6,living_street=5,cycleway=2.4,service=4,path=2,footway=2,busway=7)
R=json.load(open(sys.argv[1]))['segments'];h=float(sys.argv[3]);k=float(sys.argv[4])
KK=[(str(q[0])[:4],LineString(list(zip(q[2][::2],q[2][1::2])))) for q in json.load(open('/home/user/gothenburg-3d/data-raw/kerbs.json')) if len(q[2])>=4]
ims=[]
for a in sys.argv[5:]:
    x,z=map(float,a.split(','));im=photo(x-h,z-h,x+h,z+h,k).convert('RGB');d=ImageDraw.Draw(im);b=box(x-h,-z-h,x+h,-z+h);t=lambda c:[((u-x+h)*k,(-v-z+h)*k) for u,v in c]
    for i,s in enumerate(R):
        if s['t']!='road' or s.get('tu') or s['c'] not in U or (s['c']=='path' or s['c']=='footway') and not s.get('w'):continue
        p=s['p']
        if not(min(p[::2])/10<x+h+9 and max(p[::2])/10>x-h-9 and min(p[1::2])/10<-z+h+9 and max(p[1::2])/10>-z-h-9):continue
        l=LineString([(p[j]/10,p[j+1]/10) for j in range(0,len(p),2)]);g=l.buffer(s.get('w',U[s['c']]*10)/20,cap_style=2)
        for e in ([g] if g.geom_type=='Polygon' else getattr(g,'geoms',[])): d.line(t(e.exterior.coords),fill=(0,255,0) if s['c'] in('cycleway','path') else (255,255,255) if s['c']!='service' else (170,170,170),width=2)
        m=l.intersection(b)
        if not m.is_empty:
            c=t([m.representative_point().coords[0]])[0];d.text(c,f"{i} w{s.get('w','-')}{' f%s'%s['f'] if s.get('f') else ''}{' ow' if s.get('ow') else ''}",fill=(255,255,255),stroke_width=2,stroke_fill=(0,0,0))
    for c,g in KK:
        if g.intersects(b): d.line(t(g.coords),fill={'3072':(0,255,255),'3066':(255,0,0),'3067':(255,120,0),'3071':(255,255,0)}.get(c,(255,0,255)),width=1)
    d.text((4,4),a,fill=(255,255,0),stroke_width=2,stroke_fill=(0,0,0));ims.append(im)
n=min(3,len(ims));w=ims[0].width+4;o=Image.new('RGB',(w*n,w*((len(ims)+n-1)//n)))
for i,q in enumerate(ims):o.paste(q,(i%n*w,i//n*w))
o.save(sys.argv[2]);print(o.size)
