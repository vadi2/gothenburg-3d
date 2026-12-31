import json,sys
from shapely.geometry import Polygon,box,LineString
from PIL import Image,ImageDraw
x0,z0,x1,z1,k=395,-135,470,-45,10
im=Image.open(sys.argv[1]).convert('RGB').resize((int((x1-x0)*k),int((z1-z0)*k))); d=ImageDraw.Draw(im)
B=box(x0,z0,x1,z1); D='wt-sq/public/data/'
P=lambda q:[((x-x0)*k,(z-z0)*k) for x,z in q]
C={'plaza':'yellow','pedestrian':'cyan','grass':'lime','court':'red'}
for i,l in enumerate(json.load(open(D+'landuse.json'))['landuse']):
    for r in l['r']:
        q=[(r[j]/10,-r[j+1]/10) for j in range(0,len(r),2)]
        g=Polygon(q).buffer(0)
        if g.intersects(B) and g.area<3e5: d.line(P(q+q[:1]),fill=C.get(l['c'],'white'),width=2); print(i,l['c'],l.get('yard'),round(g.area))
for l in json.load(open(D+'roads.json'))['segments']:
    r=l['p']; q=[(r[j]/10,-r[j+1]/10) for j in range(0,len(r),2)]
    if len(q)>1 and LineString(q).intersects(B): d.line(P(q),fill='blue',width=2); print(l['c'],l.get('n'),l.get('s'),l.get('w'))
im.save('drow.png')
