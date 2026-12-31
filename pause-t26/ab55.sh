S=/tmp/claude-0/s/810471504424/scratchpad
timeout 2400 node $S/shoot54.mjs $1 $S/shots/v55/$2 ${4:-standard} $S/$3 > $S/logs/$2.log 2>&1; cat $S/logs/$2.log | grep -v "no shop"; echo done $2
