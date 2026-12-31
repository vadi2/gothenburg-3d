S=/tmp/claude-0/s/646766523543/scratchpad; cd ${ROOT:-/home/user/gothenburg-3d}
for t in "$@"; do timeout 900 node tests/$t.mjs > $S/bt/$t.log 2>&1; echo "$t exit $? $(grep -c '^FAIL' $S/bt/$t.log) fails"; done
