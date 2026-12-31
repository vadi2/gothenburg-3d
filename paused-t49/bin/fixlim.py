import re
p='tests/bike-routes.mjs';t=open(p).read()
t=re.sub(r'<<<<<<< .*?\n(const LIMITS.*?\n)=======\n.*?>>>>>>> .*?\n','const LIMITS = { missing: 800, narrow: 28500, step: 55, wall: 12, post: 19 };\n',t,flags=re.S);assert '<<<<' not in t
open(p,'w').write(t)
