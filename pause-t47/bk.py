# bk.py x0 z0 x1 z1 : base-map building lines in game metres with height above the sea
import sys,math
S='/tmp/claude-0/s/356840402887/scratchpad'; sys.path.insert(0,S+'/pylib2'); sys.path.insert(1,'/home/user/gothenburg-3d/pipeline')
from pathlib import Path
import measure_heights as M, shapefile, numpy as np, zipfile
raw=Path(S)/'city'; raw.mkdir(exist_ok=True)
if not (raw/'byggnad_l.shp').exists():
    with zipfile.ZipFile(M.Remote(M.SITE+'/downloads/baskarta/baskarta_shp_v2.zip')) as z:
        print([n.filename for n in z.infolist() if n.filename.endswith('.shp')])
        for n in ('byggnad_l.shx','byggnad_l.dbf','byggnad_l.shp'): (raw/n).write_bytes(z.read(n))
x0,z0,x1,z1=map(float,sys.argv[1:5])
e=[M.TO_CITY.transform(M.ORIGIN[0]+x/M.M_LON,M.ORIGIN[1]-z/M.M_LAT) for x,z in ((x0,z1),(x1,z0))]
for s in shapefile.Reader(str(raw/'byggnad_l.shp'),encoding='utf-8').iterShapeRecords(bbox=(*e[0],*e[1])):
    lon,lat=M.TO_MAP.transform(*np.array(s.shape.points)[:,:2].T)
    print(s.record.as_dict().get('typ'),len(s.shape.points),' '.join(f'{(a-M.ORIGIN[0])*M.M_LON:.1f},{-(b-M.ORIGIN[1])*M.M_LAT:.1f},{h:.1f}' for a,b,h in zip(lon,lat,s.shape.z)))
