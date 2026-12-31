import json,sys
d,head,title=sys.argv[1:4]
b=open(d+'/body.md').read().rstrip('\n')
t=[l.rstrip('\n') for l in open(d+'/runall.log') if l.startswith('Tests: all')][-1]
h,r=b.split('\n\n',1)
b=h+'\n\n'+t+'\n\n'+r+'\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_013FrhV9qAPi9fs3kMvhAnZW\n'
json.dump({'title':title,'head':head,'base':'main','body':b,'draft':False},open(d+'/pr.json','w'))
