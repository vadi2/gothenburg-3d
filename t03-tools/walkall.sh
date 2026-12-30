# bash walkall.sh tag stations from to t : in pieces of 80, one browser at a time
cd /tmp/claude-0/s/598194872503/scratchpad; for ((a=$3;a<$4;a+=80)); do b=$((a+80<$4?a+80:$4)); timeout 1500 node walk.mjs $1 4501 $a $b $5 $2 || { pkill -f "vite preview.*4501"; sleep 2; node walk.mjs $1 4501 $a $b $5 $2; }; python3 sheet.py $1 $2 $a $b; done
