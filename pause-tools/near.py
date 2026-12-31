import sys;sys.path.insert(0,'pipeline')
import shapefile,numpy as np,math
from cemetery_walls import *
import cemetery_walls as C
D='/home/user/gothenburg-3d/data-raw/city/'
import inspect
src=inspect.getsource(C.lines3);print(src[:900])
X,Z=float(sys.argv[1]),float(sys.argv[2]);R=float(sys.argv[3])
E,N=C.TO_CITY.transform(C.ORIGIN[0]+X/C.M_LON,C.ORIGIN[1]-Z/C.M_LAT)
rot=math.atan2(.797,-.61);c,q=math.cos(rot),math.sin(rot)
for f in ('markdetaljer','anlaggningar_l'):
    r=shapefile.Reader(D+f+'.shp',encoding='latin-1')
    names=[x[0] for x in r.fields[1:]]
    for i,s in enumerate(r.iterShapes(bbox=[E-R,N-R,E+R,N+R])):
        p=np.array(s.points)-[E,N];z=getattr(s,'z',None)
        rec=r.record(s.oid)
        print(f,list(rec)[:6],[(round(x*c+y*q,2),round(x*q-y*c,2)) for x,y in p][:24], [round(v,2) for v in list(z)[:12]] if z is not None and len(z) else '')
