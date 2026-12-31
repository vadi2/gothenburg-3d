# openpr.sh WORKTREE LOG(without .log) PB BRANCH TITLE : fill the body, push, open, auto-merge. Only after looking at LOG/smoke/ride-after.png
cd /tmp/claude-0/s/266149841203/scratchpad
python3 -I - "$2.log" "$3" <<'P' || exit 1
import re,sys
t=re.search(r'^Tests: all.*$',open(sys.argv[1]).read(),re.M).group(0)
p=sys.argv[2];s=open(p).read()
s=s.replace('\nTESTS\n','\n'+t+'\n').replace('\nSMOKE\n','\nSmoke picture looked at: the rider on Gustaf Adolfs torg beside the exchange, houses, trees and people in place, nothing missing. (The new houses are not in that view.)\n')
open(p,'w').write(s)
P
cd $1; H=$(git rev-parse HEAD); grep -q "$H" ../$2.log || { echo "HEAD is not the tested commit"; exit 1; }
git push origin HEAD:refs/heads/$4 2>&1 | tail -1
N=$(gh api repos/vadi2/gothenburg-3d/pulls -f title="$5" -f head=$4 -f base=main -F body=@../$3 --jq .number); echo PR $N
gh api -X PUT repos/vadi2/gothenburg-3d/pulls/$N/ccr/auto_merge -f merge_method=squash | head -c 200
