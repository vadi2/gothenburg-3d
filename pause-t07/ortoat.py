# the aerial photo of x0,y0 (m east, north), size s
import sys,json,pathlib
from PIL import Image
sys.path.insert(0,'/tmp/claude-0/s/227322907702/scratchpad/wt55/pipeline');import roof_colours as r
T={tuple(int(v) for v in p.stem.split('_')[1:]):p for p in pathlib.Path('/tmp/claude-0/s/227322907702/scratchpad/ortoraw/orto').glob('*.png')}
P=r.Photo(T);x,y,s=map(float,sys.argv[2:5]);a,_,_=P.crop(x,y,x+s,y+s);Image.fromarray(a.astype('uint8')).save(sys.argv[1])
