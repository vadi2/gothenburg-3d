# film.sh <name> <binary> <shot> <scene> <from> <to> [options]
S=/tmp/claude-0/s/504850501831/scratchpad; cd /home/user/gothenburg-3d/renderer; mkdir -p $S/fl/$1; n=$1 b=$2 sh=$3 sc=$4 a=$5 z=$6; shift 6
SHADER_DIR=$PWD/shaders $b --scene scenes/$sc.gscn --flight scenes/film/$sh.txt --size 960x402 --from $a --to $z --exposure 2.2 --out $S/fl/$n "$@" 2>&1 | grep -E "picture|error"
