# seq.sh <name> <shot> [more options]: last 12 of 60 live frames, camera still, time running
S=/tmp/claude-0/s/504850501831/scratchpad; cd /home/user/gothenburg-3d/renderer; n=$1; shot=$2; shift 2; rm -rf $S/fl/$n; mkdir -p $S/fl/$n
SHADER_DIR=${SH:-$PWD/shaders} ${BIN:-$S/build4/gbg-render} --scene scenes/avenyn.gscn --shots scenes/avenyn-shots.txt --only $shot --size ${SIZE:-640x272} --live ${N:-60} --every 12 --step ${STEP:-0} --out $S/fl/$n "$@" 2>&1 | grep -iE "error|frames in|exposure" | tail -2; ls $S/fl/$n | head -3
