# g5.py out  x,z,half ... : crops of the photos of 2021 (left) and 2025 (right), 700 px each, with a grid
import sys,urllib.request; sys.path.insert(0,'/tmp/claude-0/s/955136484480/scratchpad/w33/pipeline')
from crowns import PHOTO
from measure_heights import M_LAT,M_LON,ORIGIN
from PIL import Image,ImageDraw
from concurrent.futures import ThreadPoolExecutor
import io,re
def one(a):
    y,(x,z,h)=a
    url=re.sub(r'width=\d+','width=700',re.sub(r'height=\d+','height=700',PHOTO.replace('orto_2025',y)))
    b=(ORIGIN[0]+(x-h)/M_LON,ORIGIN[1]+(-z-h)/M_LAT,ORIGIN[0]+(x+h)/M_LON,ORIGIN[1]+(-z+h)/M_LAT)
    im=Image.open(io.BytesIO(urllib.request.urlopen(url+','.join(f'{v:.8f}' for v in b),timeout=100).read())).convert('RGB').resize((700,700));D=ImageDraw.Draw(im)
    s=10 if h<=60 else 20 if h<=100 else 50
    for v in range(int((x-h)//s+1)*s,int(x+h)+1,s): u=(v-x+h)*350/h;D.line((u,0,u,8),fill='yellow');D.text((u+2,8),str(v),fill='yellow')
    for v in range(int((z-h)//s+1)*s,int(z+h)+1,s): u=(v-z+h)*350/h;D.line((0,u,8,u),fill='yellow');D.text((10,u-5),str(v),fill='yellow')
    return im
P=[tuple(map(float,q.split(','))) for q in sys.argv[2:]]
with ThreadPoolExecutor(3) as T: I=list(T.map(one,[(y,p) for p in P for y in('orto_2021','orto_2025')]))
W=min(4,len(I));im=Image.new('RGB',(700*W,700*((len(I)+W-1)//W)))
for i,q in enumerate(I): im.paste(q,(700*(i%W),700*(i//W)))
im.save(sys.argv[1],quality=88)
