import json,sys
from PIL import Image,ImageDraw
sys.path.insert(0,'bin'); from orto import photo
x0,z0,x1,z1=-4000,-2100,2900,4150;k=.22
im=photo(x0,z0,x1,z1,k);d=ImageDraw.Draw(im)
C=['red','yellow','cyan','magenta','lime','orange','white','deepskyblue','red','yellow','cyan','magenta','lime','orange','white']
for r,c in zip(json.load(open('/home/user/gothenburg-3d/tests/fixtures/bike-routes.json'))['routes'],C):
    p=[((r['p'][i]/10-x0)*k,(-r['p'][i+1]/10-z0)*k) for i in range(0,len(r['p']),2)]; d.line(p,fill=c,width=3); d.text(p[len(p)//2],r['n'],fill='white')
im.save('pic/routes.jpg',quality=80)
