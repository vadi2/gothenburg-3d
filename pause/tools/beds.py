import math,io
from shapely.geometry import Polygon,box
from shapely import affinity
from PIL import Image,ImageDraw
V,U=-0.735,0.835
B=[(515,225,V),(684,262,V),(640,312,V),(582,362,V),(535,412,V),(478,468,V),(372,302,U),(412,362,U),(808,335,V),(772,385,V),(735,432,V),(696,478,V),(655,522,V),(612,570,V),(905,425,U),(950,462,U),(830,515,U),(722,612,U),(600,112,V),(770,192,U),
(190,460,U),(240,508,U),(345,540,V),(362,620,V),(155,600,U),(192,632,U),(305,655,V),(500,675,V),(455,722,V),(268,742,V),(208,768,V),(400,775,V),(365,822,V),(300,880,V),(465,880,U),(520,925,U),(400,1015,U)]
im=Image.open('../beds.png');D=ImageDraw.Draw(im);got=[]
for px,py,r in B:
    x,z=-3001+px/32.35,2362+py/32.35
    c,s=math.cos(r),math.sin(r)
    f=lambda a,b:(x+a*c+b*s, z-a*s+b*c)
    q=Polygon([f(a,b) for a,b in((-1.56,-.71),(1.56,-.71),(1.56,.71),(-1.56,.71))])
    bad=[i for i,(_,_,_,o) in enumerate(got) if o.intersection(q).area>0.02]
    print(px,py,'overlaps' if bad else 'ok',[(round(got[i][3].intersection(q).area,2),B[i][:2]) for i in bad])
    if not bad: got.append((x,z,r,q))
    D.line([((X+3001)*32.35,(Z-2362)*32.35) for X,Z in q.exterior.coords],fill='red' if bad else 'cyan',width=3)
im.save('../beds2.png'); print(len(got)); print(', '.join(f"[{x:.1f}, {z:.1f}, {int(r>0)}]" for x,z,r,_ in got))
