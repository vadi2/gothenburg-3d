import sys,subprocess,gzip,numpy as np,json
def rd(b):
  b=gzip.decompress(b);n,N=np.frombuffer(b,'<u4',2);d=np.frombuffer(b,'<u4',n,8);at=np.cumsum(d);print(n,N,len(b));return at,N,b
a=rd(subprocess.run(['git','show',sys.argv[1]],capture_output=True).stdout);b=rd(subprocess.run(['git','show',sys.argv[2]],capture_output=True).stdout)
A,B=set(a[0].tolist()),set(b[0].tolist());print('only a',len(A-B),'only b',len(B-A));print(sorted(A-B)[:20],sorted(B-A)[:20])
