"""undo.py key... : puts lines of roads.json back as they are in HEAD"""
import subprocess,json,sys
f='public/data/roads.json';old=subprocess.check_output(['git','show','HEAD:'+f],text=True).split('\n');new=open(f).read().split('\n')
for key in sys.argv[1:]:
    key=key.lstrip("=")
    k='{"t":"road","c":"cycleway","p":['+key
    o=[l for l in old if l.startswith(k)][0].rstrip(','); i=[j for j,l in enumerate(new) if l.startswith(k)][0]
    new[i]=o+(',' if new[i+1].startswith('{') else '')
t='\n'.join(new);json.loads(t);open(f,'w').write(t)
