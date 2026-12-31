set -e; S=/tmp/claude-0/s/646766523543/scratchpad; cd $S/r9; npm run build > $S/r9p/build.log 2>&1 || { tail -20 $S/r9p/build.log; exit 1; }
ROOT=$S/r9 timeout 900 node $S/bin/shoot.mjs $S/r9p/$1- $S/r9p/$2.json 14 2>&1 | tail -20
cd $S/r9p; python3 - $1 $2 <<P
from PIL import Image
import json,sys
v=[q['name'] for q in json.load(open(sys.argv[2]+'.json'))]
o=Image.new('RGB',(2560,720*((len(v)+1)//2)))
for i,q in enumerate(v): o.paste(Image.open(f'{sys.argv[1]}-{q}.png').convert('RGB'),(i%2*1280,i//2*720))
o.save(sys.argv[1]+'s.png')
P
