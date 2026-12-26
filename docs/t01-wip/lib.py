import sys,json,gzip,pathlib,numpy as np
R='/home/user/gothenburg-3d'
sys.path.insert(0,R+'/pipeline')
import level_streets as ls
from real_ground import Ground
data=pathlib.Path(R+'/public/data')
head,ground=ls.heights(data)
N=5; cols,rows=head['cols'],head['rows']; fine=head['cell']/N
def load(p):
    b=gzip.decompress(open(p,'rb').read()); n,_=np.frombuffer(b,'<u4',2); at=np.cumsum(np.frombuffer(b,'<u4',n,8)); k=n*36
    lo=np.frombuffer(b,np.uint8,k,8+4*n).astype(int); hi=np.frombuffer(b,np.uint8,k,8+4*n+k).astype(int); z=lo|hi<<8
    d=((z>>1)^-(z&1)).reshape(n,6,6); d=((np.cumsum(np.cumsum(d,1),2)+32768)%65536-32768)
    F=np.zeros(((rows-1)*N+1,(cols-1)*N+1),np.float32); r,c=np.divmod(at,cols)
    for i in range(6):
        for j in range(6): F[r*N+i,c*N+j]=d[:,i,j]/100
    return F
def full():
    S='/tmp/claude-0/s/774981112403/scratchpad'
    A,B=load(S+'/old/fine.bin'),load(data/'terrain-fine.bin')
    X=head['x0']+np.arange(A.shape[1])*fine; Z=head['z0']+np.arange(A.shape[0])*fine
    XX,ZZ=np.meshgrid(X,Z); g=ground(np.stack([XX.ravel(),-ZZ.ravel()],1)).reshape(XX.shape)
    G=Ground(pathlib.Path(R+'/data-raw'),json.loads((data/'meta.json').read_text())['origin'])
    s,k=G.at(XX,-ZZ,soft=False)
    return XX,ZZ,g,A,B,np.maximum(s-2,0),k
