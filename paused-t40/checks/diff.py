import json,subprocess
W='/tmp/claude-0/s/266149841203/scratchpad/w51'
new=json.load(open(W+'/public/data/buildings.json'))
old=json.loads(subprocess.check_output(['git','-C',W,'show','HEAD~1:public/data/buildings.json']))
print(new.keys())
k=lambda b:json.dumps(b,sort_keys=True)
o={k(b) for b in old['buildings']};n={k(b) for b in new['buildings']}
print(len(old['buildings']),len(new['buildings']))
for b in old['buildings']:
    if k(b) not in n: print('-',k(b))
for b in new['buildings']:
    if k(b) not in o: print('+',k(b))
