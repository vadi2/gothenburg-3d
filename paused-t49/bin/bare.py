import sys;sys.path.insert(0,'/tmp/claude-0/s/646766523543/scratchpad/bin')
from orto import photo
x,z,s,k=map(float,sys.argv[1:5]);r=photo(x-s/2,z-s/2,x+s/2,z+s/2,k);(r[0] if isinstance(r,tuple) else r).convert('RGB').save(sys.argv[5])
