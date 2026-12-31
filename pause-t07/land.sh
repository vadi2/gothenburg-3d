S=/tmp/claude-0/s/227322907702/scratchpad; W=$1; P=$2; shift 2; cd $S/$W # usage: land.sh <worktree> <push script> letters...
for n in $@; do
  git fetch -q origin main
  if ! git merge -q origin/main >/dev/null 2>&1; then
    git diff --name-only --diff-filter=U | grep -q from-above/middle.md && python3 -I $S/midres.py && git add docs/reference/from-above/middle.md
    if git diff --name-only --diff-filter=U | grep -q '^public/data/roads'; then git checkout origin/main -- public/data/roads.bin public/data/roads.json; $S/pyv/bin/python3 -I pipeline/seen_streets.py public/data < /dev/null; git add public/data; fi
    BAD=$(git diff --name-only --diff-filter=U | grep -v '^docs/found/\|^public/data/landuse.json$'); [ -n "$BAD" ] && { echo "CODE CONFLICT: $BAD"; exit 3; }
    for f in $(git diff --name-only --diff-filter=U | grep '^docs/found/'); do
      git cat-file -e origin/main:$f 2>/dev/null || git rm -q $f; done
    python3 -I $S/docsres.py
    git checkout -q --theirs public/data/landuse.json 2>/dev/null
    $S/pyv/bin/python3 -I pipeline/gravel_tone.py ../ortoraw public/data | wc -l
    git add -A; grep -rl '^<<<<<<<\|^>>>>>>>' docs/found public/data/landuse.json && exit 4
    (echo "Merge main"; echo; cat $S/msg.txt) | git commit -q -F -
  fi
  git diff --quiet HEAD@{1} HEAD -- package-lock.json 2>/dev/null || (cd $S/wt59 && cp $S/$W/package*.json . && npm ci > /dev/null 2>&1; git checkout -q package.json package-lock.json)
  node tests/doors.mjs || exit 5; node tests/solar-panels.mjs > /dev/null || { echo solar; exit 5; }
  node tests/run-all.mjs > $S/run_${W}_$n.log 2>&1; grep "short run,\|^All \|^Tests:\|FAIL " $S/run_${W}_$n.log | cut -c1-300
  grep -q "^Tests: all" $S/run_${W}_$n.log || exit 1
  git fetch -q origin main
  if git merge-tree --write-tree HEAD origin/main >/dev/null; then bash $S/$P $S/run_${W}_$n.log; echo PUSHED; exit 0; fi
done; echo "four runs, still conflicts"; exit 2
