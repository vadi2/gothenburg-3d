#!/bin/bash
# land.sh: merge main, redo the divided paths and the ground, test, push and open the PR when main does not conflict
S=/tmp/claude-0/s/646766523543/scratchpad; cd $S/riders || exit 1; RAW=/home/user/gothenburg-3d/data-raw
for n in 1 2 3 4; do
  if [ "$FIRST" = 1 ]; then FIRST=0; else
  [ -f "$(git rev-parse --git-path MERGE_HEAD)" ] || { git fetch -q origin main; git merge origin/main > $S/merge.txt 2>&1; }
  git diff --name-only --diff-filter=U | grep -q "^pipeline/build_city.py$" && python3 -I $S/imports.py | grep -q merged && python3 -m py_compile pipeline/build_city.py && git add pipeline/build_city.py
  odd=$(git diff --name-only --diff-filter=U | grep -vE '^public/data/(roads|furniture)\.(json|bin)$|^public/data/(terrain-fine|far-trees)\.bin$')
  [ -n "$odd" ] && { echo "UNEXPECTED CONFLICT $odd"; exit 2; }
  $S/data.sh || exit 4
  git add -A public && git commit -qm "Merge main; divided paths on its streets

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_013FrhV5gEzxTZrr2WFWKikB"
  fi
  node tests/run-all.mjs > $S/run-all-ks3.txt 2>&1 || { echo "TESTS FAILED"; exit 5; }
  tail -4 $S/run-all-ks3.txt
  line=$(grep '^Tests: all ' $S/run-all-ks3.txt | tail -1); [ -z "$line" ] && { echo "NO LINE"; exit 6; }
  if tail -3 $S/run-all-ks3.txt | grep -q '^Next: main conflicts'; then echo "again"; continue; fi
  LINE="$line" python3 -c "
import os;S='$S/';open(S+'pr-now.md','w').write(open(S+'pr-all.md').read().replace('@TESTS@',os.environ['LINE']))"
  git push -q -u origin claude/t49-kerb-strips || exit 7
  gh api repos/vadi2/gothenburg-3d/pulls -f title="Real streets round Grimmereds by; cycle paths: no grass by the kerb, divided paths on their real line (T49)" -f head=claude/t49-kerb-strips -f base=main -F body=@$S/pr-now.md --jq '"PR \(.number) \(.html_url) draft=\(.draft)"'
  exit 0
done
echo "GAVE UP after 4"
