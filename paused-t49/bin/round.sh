S=/tmp/claude-0/s/646766523543/scratchpad; cd /home/user/gothenburg-3d
while pgrep -f tests/closed-streets.mjs >/dev/null; do sleep 2; done
npm run build 2>&1 | tail -1
(cd $S/base && git checkout -q --detach origin/main && npx vite build 2>&1 | tail -1)
node tests/closed-streets.mjs $S/o1 > $S/closed.txt 2>&1; echo closed $?
node tests/bike-routes.mjs $S/o2 > $S/routes.txt 2>&1; echo routes $?; grep "ok  \|FAIL" $S/routes.txt
npm run smoke > $S/smoke.txt 2>&1; echo smoke $?
node $S/bin/shoot.mjs $S/shots/ba- $S/v8.json 14
ROOT=$S/base node $S/bin/shoot.mjs $S/shots/bb- $S/v8.json 14
Q=cinematic SETTLE=100000 node $S/bin/shoot.mjs $S/shots/ca- $S/v9.json 14
Q=cinematic ROOT=$S/base SETTLE=100000 node $S/bin/shoot.mjs $S/shots/cb- $S/v9.json 14
