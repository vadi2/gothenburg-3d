S=/tmp/claude-0/s/287195070217/scratchpad; cd $S/u3; git fetch -q origin main; git merge origin/main 2>&1 | grep CONFLICT
git checkout --theirs public/data/roads.json public/data/roads.bin; export PYTHONPATH=$S/zop; python3 pipeline/planned_tracks.py; python3 pipeline/seen_streets.py public/data
python3 - <<'E'
import json,re,subprocess,sys
sys.path.insert(0,'pipeline'); import pack,pathlib
m=json.loads(subprocess.check_output(['git','show','origin/main:public/data/roads.json'])); p=pathlib.Path('public/data/roads.json'); b=json.loads(p.read_text()); n=0
for x,y in zip(m['segments'],b['segments']):
    if x!=y and not (1500<y['p'][0]<8800 and 12400<y['p'][1]<20100): print('back to main',x.get('n'),y['p'][:2]); y.clear(); y.update(x); n+=1
if n: pack.write_layer(p,b)
q='docs/reference/worst-first.md'; s=open(q).read()
s=re.sub(r"<<<<<<< HEAD\n.*?=======\n(.*?)>>>>>>> origin/main\n",r"\1",s,flags=re.S)
for a,c in []:
    s,k=re.subn(a,c,s); print(k)
open(q,'w').write(s)
E
grep -o '\*\*T43\*\*[^·]*' docs/reference/worst-first.md; grep -c '^| 117 \|^| 120 ' docs/reference/worst-first.md; grep -rn '^<<<<<<<\|^>>>>>>>' docs src pipeline public/data | head -3
node tests/ringon-yards.mjs; npm run build 2>&1|tail -1; node tests/packed-layers.mjs | grep -v "^ok"; ls -l public/data/roads.bin
git add -A public pipeline src docs; { echo "Merge origin/main"; echo; tail -2 $S/msg31.txt; } > $S/m.txt; git commit -qF $S/m.txt; git status --short; git log --oneline -1
