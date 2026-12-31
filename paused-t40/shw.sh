# shw.sh WORKTREE PREFIX build|no cams... ; montage r/PREFIXm.png
W=$1; P=$2; B=$3; shift 3; cd /tmp/claude-0/s/266149841203/scratchpad/$W
[ $B = build ] && npx vite build >/dev/null 2>&1; WAIT=25000 timeout 900 node ../shot.mjs $PWD $PWD/../r/${P}_ - "$@" 2>&1 | grep -v "^//" | tail -40 > ../o4.log
cd ..; python3 mont.py $(for c in "$@"; do echo r/${P}_${c%%:*}.png; done) r/${P}m.png
