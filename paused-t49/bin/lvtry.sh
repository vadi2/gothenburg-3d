# name SP GU WB
cd /tmp/claude-0/s/646766523543/scratchpad/riders; d=../lv2/d$1; mkdir -p $d; for f in roads meta buildings water terrain; do cp public/data/$f.json $d/; done; cp public/data/terrain.bin $d/
SP=$2 GU=$3 WB=$4 python3 pipeline/level_streets.py $d /home/user/gothenburg-3d/data-raw > $d/log 2>&1; cp $d/terrain-fine.bin ../lv2/t$1.bin
