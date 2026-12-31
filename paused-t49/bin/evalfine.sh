S=/tmp/claude-0/s/646766523543/scratchpad; cd $S/riders
for b in "$@"; do echo "== $b $(stat -c%s ../lv2/$b.bin)"; cp ../lv2/$b.bin public/data/terrain-fine.bin
bash ../bin/lvcmp.sh $S/lv2/$b.bin > ../lv2/cmp-$b.txt; grep '^bike\|^street' ../lv2/cmp-$b.txt; ROOT=$PWD node ../bin/ptilt.mjs | sed -n 2,3p; node tests/street-tilt.mjs | grep 'sideways\|FAIL'; done
