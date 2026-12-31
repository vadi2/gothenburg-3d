# both sides only delete or count: inside each conflict keep list lines that both have, plus lines that one side added; then count again
import re,subprocess,sys
p='docs/reference/from-above/middle.md'
def show(n): return subprocess.run(['git','show',f':{n}:{p}'],capture_output=True,text=True).stdout.splitlines()
base,ours,theirs=map(set,(show(1),show(2),show(3)))
out=[];side=None;L=[];R=[]
for l in open(p).read().split('\n'):
    if l.startswith('<<<<<<<'): side='L';L=[];R=[];continue
    if side and l.startswith('======='): side='R';continue
    if side and l.startswith('>>>>>>>'):
        side=None; keep=[]
        for q in L+[r for r in R if r not in L]:
            if q.startswith('## '):
                if not any(k.split('(')[0]==q.split('(')[0] for k in keep): keep.append(q)
            elif q in base and not(q in ours and q in theirs): continue
            else: keep.append(q)
        out+=keep;continue
    (L if side=='L' else R if side=='R' else out).append(l)
t='\n'.join(out)
def fix(m):
    n=len(re.findall(r'^- ',m[0],re.M)); return re.sub(r'\(\d+\)(?=\n)',f'({n})',m[0],count=1)
t2=re.sub(r'^## T07:.*?(?=^## |\Z)',fix,t,flags=re.S|re.M)
open(p,'w').write(t2)
