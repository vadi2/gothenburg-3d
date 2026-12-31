S=/tmp/claude-0/s/646766523543/scratchpad; cd $S/both
for t in cyclists robot-rider smoke bike-routes city-sense people-feet path-signs bridge-heights tram-decks queues city look-around; do timeout 900 node tests/$t.mjs > $S/bt3/$t.log 2>&1; echo "$t exit $? $(grep -c ^FAIL $S/bt3/$t.log)"; done; grep -h ^FAIL $S/bt3/*.log
