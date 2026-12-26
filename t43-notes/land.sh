# land.sh <dir> <branch> <pr> <body-in> : full run; push + text only when all passed and no conflict
S=/tmp/claude-0/s/287195070217/scratchpad; cd $1; H=$(git rev-parse HEAD)
timeout 5400 node tests/run-all.mjs --jobs=2 > $S/t-all.log 2>&1
git grep -qE "^(<<<<<<<|>>>>>>>) " HEAD -- src docs public pipeline tests "*.md" && { echo CONFLICT MARKERS; exit; }
L=$(grep '^Tests: all .* passed on '$H $S/t-all.log | tail -1); grep '^Tests:\|FAIL' $S/t-all.log | tail -5
[ -n "$L" ] || { echo NOT PASSED; exit; }
git fetch -q origin main
git merge-tree --write-tree HEAD origin/main | grep CONFLICT && { echo CONFLICT, not pushed; exit; }
L="$L" python3 - $4 $S/body.out <<'P'
import sys,os
t=open(sys.argv[1]).read(); assert '@@TESTS@@' in t; open(sys.argv[2],'w').write(t.replace('@@TESTS@@',os.environ['L']))
P
[ -n "$3" ] && gh api -X PATCH repos/vadi2/gothenburg-3d/pulls/$3 -F body=@$S/body.out --jq .number
git push origin HEAD:$2 2>&1 | tail -1
[ -n "$3" ] && gh api -X PUT repos/vadi2/gothenburg-3d/pulls/$3/ccr/auto_merge -f merge_method=squash | head -c 200
date -u +%H:%M
