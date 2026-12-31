cd /tmp/claude-0/s/310342510525/scratchpad/ks; P="../venv/bin/python -I"
cat ../m0/public/data/roads.json > public/data/roads.json
for i in 1 2; do $P pipeline/highway_lanes.py public/data/roads.json ../raw/osm_ways.json; $P pipeline/road_widths.py public/data/roads.json > ../work/mw/w.txt; head -1 ../work/mw/w.txt; done
$P pipeline/seen_streets.py public/data; $P ../work/mwstat.py | head -45
