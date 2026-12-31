"""sheet6.py out half x,z ...: aerial unrolled about each place (35 m each way), with measured edges"""
import json,subprocess,sys
from shapely.geometry import LineString,Point
from shapely import STRtree
from PIL import Image,ImageDraw
S='/tmp/claude-0/s/646766523543/scratchpad';R=json.load(open(S+'/r3/public/data/roads.json'))['segments']
K=[(str(k[0])[:4],LineString(list(zip(k[2][::2],k[2][1::2])))) for k in json.load(open('/home/user/gothenburg-3d/data-raw/kerbs.json')) if len(k[2])>=4];T=STRtree([g for _,g in K])
C=[(i,LineString([(a/10,b/10) for a,b in zip(s['p'][::2],s['p'][1::2])])) for i,s in enumerate(R) if s['t']=='road' and s['c']=='cycleway' and s.get('f',0)>1]
H=6;P=12;rows=[]
for a in sys.argv[2:]:
    x,z=map(float,a.split(','));q=Point(x,-z);i,l=min(C,key=lambda c:c[1].distance(q));m=l.project(q);s0=max(0,m-26);s1=min(l.length,m+26)
    subprocess.run(['python3',S+'/bin/unroll3.py',str(i),str(s0),str(s1),str(H),str(P),S+'/nr6.png'],capture_output=True)
    im=Image.open(S+'/nr6.png').convert('RGB');d=ImageDraw.Draw(im);u=s0+1
    while u<s1-1:
        A,B,c=l.interpolate(u-.5),l.interpolate(u+.5),l.interpolate(u);n=A.distance(B) or 1;nx,ny=-(B.y-A.y)/n,(B.x-A.x)/n
        ray=LineString([(c.x-nx*H,c.y-ny*H),(c.x+nx*H,c.y+ny*H)])
        for j in T.query(ray,predicate='intersects'):
            g=K[j][1].intersection(ray)
            for w in getattr(g,'geoms',[g]):
                w=w.centroid;o=ray.project(w)-H;X=(u-s0)*P;Y=(H-o)*P
                d.ellipse([X-2,Y-2,X+2,Y+2],fill={'3072':(0,255,255),'3066':(255,0,0),'3071':(255,255,0)}.get(K[j][0],(255,0,255)))
        u+=3
    s=R[i];d.text((3,H*2*P-13),f"{a} w{s.get('w')} f{s['f']} walk {'up' if s['f']==2 else 'down'}",fill=(255,255,255),stroke_width=2,stroke_fill=(0,0,0));rows.append(im)
o=Image.new('RGB',(max(r.width for r in rows),sum(r.height+4 for r in rows)));y=0
for r in rows:o.paste(r,(0,y));y+=r.height+4
o.save(sys.argv[1]);print(o.size)
