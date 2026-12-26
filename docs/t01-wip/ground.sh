cd /home/user/gothenburg-3d; S=/tmp/claude-0/s/774981112403/scratchpad
cp public/data/terrain-fine.bin $S/before.bin
git checkout origin/main -- public/data/cliffs.json
set -eo pipefail
(set -e; ulimit -v 13000000; python3 -B pipeline/level_streets.py public/data data-raw 2>&1 | tail -n 2; python3 -B pipeline/build_rocks.py data-raw public/data; python3 -B pipeline/build_outskirts.py) | tail -n 6 | cut -c1-160
python3 -B $S/woodbits.py; git checkout origin/main -- public/data/rocks.json; rm -rf pipeline/__pycache__; python3 $S/rocksadd.py
cp public/data/terrain-fine.bin $S/keep.bin
npm run build 2>&1 | tail -n 2
set +e
node tests/city-sense.mjs $S/csA > $S/csA.txt 2>&1; grep -A5 FAIL $S/csA.txt | cut -c1-140
