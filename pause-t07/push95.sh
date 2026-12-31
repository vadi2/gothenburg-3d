L=$(grep '^Tests: all' $1 | tail -1); [ -z "$L" ] && exit 1
export L; python3 - <<'P' || exit 1
import os
s=open('../b95.md').read().replace('PHOTOS',open('../ph95.txt').read().strip()).replace('TESTSLINE',os.environ['L'])
assert 'SECONDLOOK' not in s and 'PHOTOS' not in s
open('../b95f.md','w').write(s)
P
git push -u origin claude/t07-kvarnberget || exit 1
N=$(gh api repos/vadi2/gothenburg-3d/pulls -f title="Kvarnberget and Sankt Eriksgatan: each house in its own brick, plaster and granite (T07)" -f head=claude/t07-kvarnberget -f base=main -F draft=false -F body=@../b95f.md --jq .number); echo PR $N
gh api -X PUT repos/vadi2/gothenburg-3d/pulls/$N/ccr/auto_merge -f merge_method=squash | head -c 200
echo "- PR #$N open (R95), auto-merge" >> ../STATE.md
