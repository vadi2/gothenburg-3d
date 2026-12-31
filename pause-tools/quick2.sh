# quick.sh DIST OUT cams quality   served by python, beside other pictures
export NODE_PATH=$(npm root -g) W=960 H=600; S=/tmp/claude-0/s/344815309097/scratchpad
python3 -m http.server 4997 -d $1 >/dev/null 2>&1 & P=$!; sleep 1; rm -rf $S/$2; mkdir -p $S/$2; node $S/seq.cjs 4997 $S/$2 "$3" $4; kill $P; python3 $S/sheet.py $S/$2 2
