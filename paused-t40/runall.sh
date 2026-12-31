cd /tmp/claude-0/s/266149841203/scratchpad/$1; node tests/run-all.mjs ../$2 > ../$2.log 2>&1; grep -E "^===== .*FAILED| FAIL " ../$2.log; tail -5 ../$2.log | cut -c1-200
