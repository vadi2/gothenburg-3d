# go.sh outDir shots... : types, build, pictures, one sheet; stops at the first failure
S=/tmp/claude-0/s/429443551983/scratchpad; cd $S/wt/r8; node tests/types.mjs 2>&1 | tail -4 | tee $S/types.log; grep -q "^ok" $S/types.log || exit 1
npm run build </dev/null > $S/build.log 2>&1 || { tail -25 $S/build.log; exit 1; }
o=$1; shift; DIST=$S/wt/r8/dist node $S/shots.mjs $o "$@" | grep -iE "error|ready|:\["; cd $S; venv/bin/python -I sheet.py $o $(for a in "$@"; do echo ${a%%=*}; done)
