# lines3d.py x0 z0 x1 z1 : every survey line touching the box: kind, x, z (south), height above sea
import sys,shapefile,pathlib; sys.path.insert(0,'/home/user/gothenburg-3d/pipeline')
import measure_heights as m, numpy as np
x0,z0,x1,z1=map(float,sys.argv[1:5]); raw=pathlib.Path('/tmp/claude-0/s/429443551983/scratchpad/rawcity')
a=m.TO_CITY.transform(m.ORIGIN[0]+x0/m.M_LON,m.ORIGIN[1]-z1/m.M_LAT); b=m.TO_CITY.transform(m.ORIGIN[0]+x1/m.M_LON,m.ORIGIN[1]-z0/m.M_LAT)
for s in shapefile.Reader(str(raw/'byggnad_l.shp'),encoding='utf-8').iterShapeRecords(bbox=(*a,*b)):
    lon,lat=m.TO_MAP.transform(*np.array(s.shape.points)[:,:2].T)
    print(s.record['typ'],[(round(float((o-m.ORIGIN[0])*m.M_LON),1),round(float((m.ORIGIN[1]-t)*m.M_LAT),1),round(z,1)) for o,t,z in zip(lon,lat,s.shape.z)])
