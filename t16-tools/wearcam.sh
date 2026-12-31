# cam.sh <label> <spots.json> <dir served> <port> [EXTRA]
cd /tmp/claude-0/s/969574580756/scratchpad; mkdir -p shots/$1; python3 -m http.server $4 --directory $3 >/dev/null 2>&1 & P=$!; sleep 1
cd /tmp/claude-0/s/969574580756/scratchpad; PORT=$4 EXTRA="$5" SPOTS="$(cat $2)" node wearcam.mjs shots/$1; kill $P
python3 montage.py shots/$1 m $(python3 -c "import json;print(*[s['n'] for s in json.load(open('$2'))])")
