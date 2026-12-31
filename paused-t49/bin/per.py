import json
t=open('/tmp/claude-0/s/646766523543/scratchpad/bt3/cyclists.log').read()
i=t.index('\n[\n');j=t.index('\n]\n',i)
for n,w,c,wa in json.loads(t[i:j+3]):print(n,c)
