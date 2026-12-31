"""along.py x0 z0 x1 z1 half_width px_per_m out.png : the aerial photo turned so that the line from (x0,z0) to (x1,z1) runs left to right, first point left; up = left of travel. Ruler ticks each metre at the left."""
import sys,math
sys.path.insert(0,'/tmp/claude-0/s/646766523543/scratchpad/bin')
from orto import photo
from PIL import Image,ImageDraw
x0,z0,x1,z1,h,k=map(float,sys.argv[1:7])
L=math.dist((x0,z0),(x1,z1)); ux,uz=(x1-x0)/L,(z1-z0)/L; lx,lz=uz,-ux
c=[(x0+ux*s+lx*o,z0+uz*s+lz*o) for s in(0,L) for o in(-h,h)]
a,b,cx,d=min(p[0] for p in c)-1,min(p[1] for p in c)-1,max(p[0] for p in c)+1,max(p[1] for p in c)+1
im=photo(a,b,cx,d,k); W,H=round(L*k),round(2*h*k)
# output (u,v) -> s=u/k, o=h-v/k
A=(ux,-lx*1,0,uz,-lz,0)
ox,oz=x0+lx*h-a,z0+lz*h-b
out=im.transform((W,H),Image.AFFINE,(ux,-lx,ox*k,uz,-lz,oz*k),Image.BICUBIC)
dr=ImageDraw.Draw(out)
for o in range(int(-h),int(h)+1):
    v=(h-o)*k; dr.line([(0,v),(6 if o%5 else 16,v)],fill=(255,255,0)); 
    if o%5==0: dr.text((18,v-5),str(o),fill=(255,255,0))
out.save(sys.argv[7])
