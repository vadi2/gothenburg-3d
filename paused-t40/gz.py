import sys
src=open('/tmp/claude-0/s/266149841203/scratchpad/gnd.py').read().split('\ng=ground')[0]
exec(src); g=ground(pathlib.Path('/tmp/claude-0/s/266149841203/scratchpad/w40/public/data'))
for q in sys.argv[1:]:
  x,z=map(float,q.split(',')); print(q,round(float(g(x,-z)),2))
