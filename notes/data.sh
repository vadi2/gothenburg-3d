#!/bin/bash
# data.sh: my changes on main's street data (of MERGE_HEAD, or the last main merged in)
S=/tmp/claude-0/s/646766523543/scratchpad; cd $S/riders || exit 1; RAW=/home/user/gothenburg-3d/data-raw
M=$(git rev-parse -q --verify MERGE_HEAD || git merge-base HEAD origin/main); git checkout $M -- public/data/{roads,furniture}.{json,bin} public/data/terrain-fine.bin public/data/far-trees.bin || exit 3
python3 -I pipeline/ride_side.py $RAW public/data | tail -1
python3 -I pipeline/beyond_edge_streets.py $RAW public/data grimmeredsby kavas | tail -3
python3 -I pipeline/clear_doorsteps.py public/data/roads.json --check | tail -1
python3 pipeline/level_streets.py public/data $RAW | tail -1; [ ${PIPESTATUS[0]} = 0 ] || exit 4
python3 -I pipeline/far_trees.py $RAW public/data | tail -2; exit ${PIPESTATUS[0]}
