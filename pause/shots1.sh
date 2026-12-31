#!/bin/bash
# shots.sh outdir spec keys...  one server, one browser per key (2 at a time), contact sheet per key
cd /tmp/claude-0/s/878002465951/scratchpad; o=$1; sp=$2; shift 2; mkdir -p $o; export PORT=$((5200+RANDOM%700))
R=${ROOT:-/home/user/gothenburg-3d}
python3 -I -m http.server $PORT --directory $R/dist >/dev/null 2>&1 & sv=$!; trap "kill $sv" EXIT; sleep 0.6
printf '%s\n' "$@" | xargs -P 1 -I{} timeout 1100 node shot.mjs $o/s $sp {}
for k in "$@"; do python3 sheet.py $o/s-$k $o/$k.png || true; done
