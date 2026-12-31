import json,subprocess,sys,pathlib
sys.path.insert(0,'pipeline'); import pack
a=json.loads(subprocess.check_output(['git','show','57a56c741:public/data/landuse.json']))['landuse']
p=pathlib.Path('public/data/landuse.json'); L=json.loads(p.read_text())
A={json.dumps(o['r']):o for o in a if o['c']=='gravel'}; n=0
for o in L['landuse']:
    q=A.get(json.dumps(o['r']))
    if q and o['c']=='gravel' and o['r'][0][0]!=-37139 and q.get('yard')!=o.get('yard'):
        n+=1; o.pop('yard',0)
        if 'yard' in q: o['yard']=q['yard']
pack.write_layer(p,L); print(n,'marks back')
