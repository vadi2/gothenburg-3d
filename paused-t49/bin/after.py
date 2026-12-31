"""after.py out ids...: aerial unrolled along the path as it is now, with its edges (green) and its line (white)"""
import json,subprocess,sys
from shapely.geometry import LineString
from PIL import Image,ImageDraw
S='/tmp/claude-0/s/646766523543/scratchpad';R=json.load(open(S+'/r3/public/data/roads.json'))['segments'];H=6;P=9;rows=[]
for i in map(int,sys.argv[2:]):
    s=R[i];p=s['p'];l=LineString([(p[k]/10,p[k+1]/10) for k in range(0,len(p),2)]);m=l.length*.5;s0=max(0,m-26);s1=min(l.length,m+26)
    t=S+f'/a{sys.argv[2]}.png';subprocess.run(['python3',S+'/bin/unroll3.py',str(i),str(s0),str(s1),str(H),str(P),t],capture_output=True)
    im=Image.open(t).convert('RGB');d=ImageDraw.Draw(im);w=s['w']/20;to=1 if s['f']==2 else -1;v=w-s.get('wk',20)/10
    for o,c in ((w,(0,255,0)),(-w,(0,255,0)),(to*v,(255,255,255))):
        for x in range(0,im.width,24):d.line([x,(H-o)*P,x+7,(H-o)*P],fill=c)
    c=l.interpolate(m);d.text((3,H*2*P-11),f"{i} ({c.x:.0f},{-c.y:.0f}) w{s['w']} wk{s.get('wk')} {'up' if to>0 else 'down'}",fill=(255,255,255),stroke_width=2,stroke_fill=(0,0,0))
    rows.append(im)
o=Image.new('RGB',(472,len(rows)*111))
for k,r in enumerate(rows):o.paste(r,(0,k*111))
o.save(sys.argv[1])
