"""Merges the one conflict that is only the long line of imports in pipeline/build_city.py; leaves anything else alone."""
import re
p='pipeline/build_city.py';t=open(p).read()
ms=re.findall(r'<<<<<<< HEAD\n(import [^\n]*\n)=======\n(import [^\n]*\n)>>>>>>> origin/main\n',t)
if len(ms)==1 and t.count('<<<<<<<')==1:
    names=set(ms[0][1][7:].strip().split(', '))|{'ride_side'}
    t=re.sub(r'<<<<<<< HEAD\n.*?>>>>>>> origin/main\n',lambda _:'import '+', '.join(sorted(names))+'\n',t,flags=re.S)
    open(p,'w').write(t);print('imports merged')
