import subprocess,pathlib
f=pathlib.Path('public/data/landuse.json'); new=f.read_text().split('\n')
old=subprocess.run(['git','show','origin/main:public/data/landuse.json'],capture_output=True,text=True).stdout.split('\n')
for head in ('{"r":[[2112,-4477,2173,-4538',):
    o=[l for l in old if l.startswith(head)]; n=[i for i,l in enumerate(new) if l.startswith(head)]
    print(len(o),len(n)); 
    if len(o)==len(n)==1: new[n[0]]=o[0] if new[n[0]].endswith(',') else o[0].rstrip(',')
f.write_text('\n'.join(new))
