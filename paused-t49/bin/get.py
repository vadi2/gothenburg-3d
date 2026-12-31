import sys,zipfile; sys.path.insert(0,'/home/user/gothenburg-3d/pipeline')
from measure_heights import Remote,SITE
n=sys.argv[1]; out='/tmp/claude-0/s/646766523543/scratchpad/city/'
with zipfile.ZipFile(Remote(f"{SITE}/downloads/baskarta/baskarta_shp_v2.zip")) as z:
    for e in ('shx','dbf','shp'):
        open(out+f'{n}.{e}','wb').write(z.read(f'{n}.{e}'))
print(n,'ok')
