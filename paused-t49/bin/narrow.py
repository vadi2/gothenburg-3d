"""narrow.py: sheet of unrolled aerial of narrow divided paths, 70 m from their middle, with the edges measured on the walking (W) and riding side"""
import json,subprocess,sys,math,statistics as st
from shapely.geometry import LineString
from shapely import STRtree
from PIL import Image,ImageDraw
S='/tmp/claude-0/s/646766523543/scratchpad';R=json.load(open(S+'/r3/public/data/roads.json'))['segments']
K=[(str(k[0])[:4],LineString(list(zip(k[2][::2],k[2][1::2])))) for k in json.load(open('/home/user/gothenburg-3d/data-raw/kerbs.json')) if len(k[2])>=4]
T=STRtree([g for _,g in K])
ids=list(map(int,sys.argv[2:]));H=6;P=9;rows=[]
for i in ids:
    s=R[i];p=s['p'];l=LineString([(p[k]/10,p[k+1]/10) for k in range(0,len(p),2)]);m=l.length*.4;s0=max(0,m-35);s1=min(l.length,m+35)
    subprocess.run(['python3',S+'/bin/unroll3.py',str(i),str(s0),str(s1),str(H),str(P),S+'/nr.png'],capture_output=True)
    im=Image.open(S+'/nr.png').convert('RGB');d=ImageDraw.Draw(im);q=s0+1
    while q<s1-1:
        a,b,c=l.interpolate(q-.5),l.interpolate(q+.5),l.interpolate(q);n=a.distance(b) or 1;nx,ny=-(b.y-a.y)/n,(b.x-a.x)/n
        ray=LineString([(c.x-nx*H,c.y-ny*H),(c.x+nx*H,c.y+ny*H)])
        for j in T.query(ray,predicate='intersects'):
            for z in getattr(K[j][1].intersection(ray),'geoms',[K[j][1].intersection(ray)]):
                z=z.centroid;o=ray.project(z)-H;x=(q-s0)*P;y=(H-o)*P
                d.ellipse([x-1.5,y-1.5,x+1.5,y+1.5],fill={'3072':(0,255,255),'3066':(255,0,0),'3071':(255,255,0)}.get(K[j][0],(255,0,255)))
        q+=2.5
    y=st.median([0]);c=l.interpolate(m)
    d.text((4,H*2*P-12),f"{i} ({c.x:.0f},{-c.y:.0f}) w{s['w']} f{s['f']} walk {'up' if s['f']==2 else 'down'} ow{s.get('ow')}",fill=(255,255,255),stroke_width=2,stroke_fill=(0,0,0))
    rows.append(im)
o=Image.new('RGB',(max(r.width for r in rows),sum(r.height+4 for r in rows)));y=0
for r in rows:o.paste(r,(0,y));y+=r.height+4
o.save(sys.argv[1]);print(o.size)
