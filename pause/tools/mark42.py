import json,pathlib,subprocess,sys
sys.path.insert(0,'pipeline'); import pack, gravel_tone as g
from roof_colours import Photo, fetch
base=subprocess.check_output(['git','show','HEAD:public/data/landuse.json']).decode()
old={json.dumps(o['r']) for o in json.loads(base)['landuse']}
d=pathlib.Path('public/data'); p=d/'landuse.json'; L=json.loads(p.read_text())
ph=Photo(fetch(pathlib.Path('/home/user/gothenburg-3d/data-raw/orto'),json.loads((d/'meta.json').read_text())))
for o in L['landuse']:
    if o['c']=='gravel' and json.dumps(o['r']) not in old:
        t=g.tone(o['r'],ph); print(o['r'][0][:2],t,o.get('yard'))
        if 0<t[0]-t[2]<20 and 'yard' not in o: o['yard']=9
pack.write_layer(p,L)
