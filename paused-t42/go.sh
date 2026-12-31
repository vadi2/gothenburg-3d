# go.sh DIST PREFIX cams
S=/tmp/claude-0/s/002049109722/scratchpad; cd $S/wty3; D=$1; P=$2; shift 2
node $S/shot.mjs $S/r23/$D $S/r31/${P}_ "$@"; N=$(for a in "$@"; do echo ${a%%:*}; done); $S/venv/bin/python -I $S/r16/sheet.py $S/r31/${P}_ $N
