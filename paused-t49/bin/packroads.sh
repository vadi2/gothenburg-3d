cd /home/user/gothenburg-3d; python3 - <<'P'
import sys,json
sys.path[:0]=['pipeline','/tmp/claude-0/s/646766523543/scratchpad/pylib']
import pack
pack.write_bin('public/data/roads.json', json.load(open('public/data/roads.json')))
P
python3 -I pipeline/pack.py public/data --check
