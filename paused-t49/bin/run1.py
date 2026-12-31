import sys,json
sys.path.insert(0,'/home/user/gothenburg-3d/pipeline')
import path_edges
K=json.load(open('data-raw/kerbs.json'))
for a,b in (('0','1'),('-t45','-both')):
    d=json.load(open('/tmp/claude-0/s/646766523543/scratchpad/roads%s.json'%a)); print(path_edges.fix(d['segments'],K)); json.dump(d,open('/tmp/claude-0/s/646766523543/scratchpad/roads%s.json'%b,'w'))
