while pgrep -f "pmem.mjs me0 cinematic" >/dev/null; do sleep 3; done
node pmem.mjs me3 cinematic; node pmem.mjs me3 standard; python3 -I cmpim.py me0 me3 c; python3 -I cmpim.py me0 me3 s
for b in me0 me3; do echo "== $b cin"; node mem.mjs builds/$b 'quality=cinematic&t=19.25' 1920 1080; done
for b in me3 me0; do echo "== $b std"; node mem.mjs builds/$b 'quality=standard&t=19.25' 1280 720; done
echo ALLDONE
