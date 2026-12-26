# bits 6-7 of the ground map from main's outskirts.bin into the one just built
import gzip,json,subprocess,sys,numpy as np
sys.path.insert(0,'pipeline'); import pack
def rd(raw):
    w=bytearray(gzip.decompress(raw)); f=w.index(b"\n")+1; h=json.loads(w[:f]); f+=2*h["cols"]*h["rows"]; return w,h,f
M,H,f=rd(subprocess.run(['git','show','origin/main:public/data/outskirts.bin'],capture_output=True,check=True).stdout)
p='public/data/outskirts.bin'; N,K,g=rd(open(p,'rb').read())
assert all(H[k]==K[k] for k in('width','height','pixel','x0','z0')),(H,K)
n=H['width']*H['height']; a=np.frombuffer(M,np.uint8,n,f); b=np.frombuffer(N,np.uint8,n,g)
print('ground differs besides the bits:',int(((a&63)!=(b&63)).sum()),'of',n,'; rest of the file same:',M[f+n:]==N[g+n:])
d=(a&63)!=(b&63); assert ((a&7)[d]==1).all(), 'ground differs where main has no new wood'
N[g:g+n]=a.tobytes(); print('ground of main taken; new wood in', int(d.sum()), 'pixels')
open(p,'wb').write(pack.compress(bytes(N)))
