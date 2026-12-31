import sys,math,shapefile
from pyproj import Transformer
x0,x1,z0,z1=map(float,sys.argv[1:5]);LA=111320.;LO=111320*math.cos(math.radians(57.7072))
r=shapefile.Reader('raw/city/byggnad_l.shp');T=Transformer.from_crs(3007,4326,always_xy=True);I=Transformer.from_crs(4326,3007,always_xy=True)
c=[I.transform(11.9668+x/LO,57.7072-z/LA) for x in(x0,x1) for z in(z0,z1)]
for sr in r.iterShapeRecords(bbox=[min(a[0] for a in c),min(a[1] for a in c),max(a[0] for a in c),max(a[1] for a in c)]):
  p=[]
  for (e,m),z in zip(sr.shape.points,sr.shape.z):
    lo,la=T.transform(e,m);p.append(((lo-11.9668)*LO,(57.7072-la)*LA,z))
  print(sr.record[1],' '.join('(%.1f,%.1f,%.2f)'%q for q in p))
