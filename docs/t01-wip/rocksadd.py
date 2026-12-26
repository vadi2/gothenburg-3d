# the two ridges of the court at (510,3255) from our last commit of rocks.json, added to the file as it is now
import json,subprocess
f='/home/user/gothenburg-3d/public/data/rocks.json';S='/tmp/claude-0/s/774981112403/scratchpad/'
new=json.load(open(S+'ridges.json'));raw=open(f).read();m=json.loads(raw)
if new[0] not in m['rocks']:
    m['rocks']+=new;open(f,'w').write(json.dumps(m,separators=(',',':'))+('\n' if raw.endswith('\n') else ''))
print('rocks',len(m['rocks']))
