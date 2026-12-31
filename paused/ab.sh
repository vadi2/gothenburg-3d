# ab.sh sheet olddist newdist cams... : two builds, one browser at a time
T=../work/thk; s=$1; o=$2; n=$3; shift 3
node ../work/serve.mjs $o 4392 & B=$!; node ../work/shot1.mjs $T/$s-o 4392 $@; kill $B
node ../work/serve.mjs $n 4391 & A=$!; node ../work/shot1.mjs $T/$s-n 4391 $@; kill $A
../venv/bin/python - $s $@ <<'P'
import sys
from PIL import Image
s,*c=sys.argv[1:];im=Image.new('RGB',(1800,len(c)*506));T='../work/thk/'
for i,n in enumerate(v.split(':')[0] for v in c):
    for j,p in enumerate('on'): im.paste(Image.open(f'{T}{s}-{p}-{n}.png').convert('RGB').resize((900,506)),(j*900,i*506))
im.save(f'{T}sheet-{s}.jpg',quality=88)
P
