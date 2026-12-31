import sys,gzip; sys.path.append('../pylib-r'); sys.path.insert(0,'pipeline')
import numpy as np, bare_rock as B
p='public/data/bare-rock.bin'; b=gzip.decompress(open(p,'rb').read())
a=np.frombuffer(b[16:],np.uint8).reshape(B.ROWS,B.COLS); n=B.by_hand(a.copy())
ch=a!=n; r,c=np.nonzero(ch); x=B.X0+c*6; z=B.Z0+r*6
print(ch.sum(),'cells changed'); 
from collections import Counter; print(Counter((int(i//200*200),int(j//200*200)) for i,j in zip(x,z)))
open(p,'wb').write(gzip.compress(b[:16]+n.astype(np.uint8).tobytes(),9,mtime=0))
