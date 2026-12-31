set -e
cd /tmp/claude-0/s/955136484480/scratchpad/w43
git checkout origin/main -- public/data/{trees,furniture}.json public/data/landuse.json public/data/water.json
for i in 1 2; do python3 -I pipeline/small_parks.py /home/user/gothenburg-3d/data-raw public/data >/dev/null; git checkout origin/main -- public/data/park-hedges.json
python3 - <<'P'
import subprocess
h=subprocess.check_output(['git','show','origin/main:public/data/landuse.json']).decode().split('\n')
old=[l for l in h if l.startswith('{"r":[[-18590,-28396,')][0]
p='public/data/landuse.json';L=open(p).read().split('\n')
open(p,'w').write('\n'.join(old if l.startswith('{"r":[[-18590,-28396,') else l for l in L))
P
md5sum public/data/{trees,furniture,landuse,water,roads,canopy}.json | md5sum; done

python3 ../undouble.py
git status --short; git diff --stat | cat
