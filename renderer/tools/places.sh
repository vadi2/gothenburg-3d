#!/bin/sh
# The places that both downloads contain, from the dumps in renderer/scenes (see README.md): places.sh <build folder>
# <place>.gscn is for Linux, <place>-web.gscn, with less detail, for the browser.
set -e
build="$(cd "$1" && pwd)"; cd "$(dirname "$0")/.."; compile="$build/gbg-compile"
"$compile" scenes/harbour scenes/harbour.gscn --detail 90 --mid 400 --focus -70,-650,-220,-480
"$compile" scenes/harbour scenes/harbour-web.gscn --detail 45 --mid 170 --reach 900 --focus -100,-600
python3 tools/place.py 640,953 .61,.79 < shots/avenyn-street.txt > shots/avenyn-extras.txt
street="--season winter --focus 745,1090,690,1022,630,945 --people assets/people --extras shots/avenyn-extras.txt --living 24"
"$compile" scenes/avenyn scenes/avenyn.gscn $street --detail 66 --mid 160 --reach 900
"$compile" scenes/avenyn scenes/avenyn-web.gscn $street --detail 60 --mid 150 --reach 700
python3 tools/place.py -561,976 .9965,.083 < shots/haga-street.txt > shots/haga-extras.txt
street="--season winter --focus -687,951,-561,976,-430,987 --people assets/people --extras shots/haga-extras.txt --crowd 0 --living 14"
"$compile" scenes/haga scenes/haga.gscn $street --detail 80 --mid 200 --reach 600
"$compile" scenes/haga scenes/haga-web.gscn $street --detail 50 --mid 130 --reach 450
python3 tools/place.py 640,953 .61,.79 < shots/valand-street.txt > shots/valand-extras.txt
street="--season winter --focus 598,902,622,925 --people assets/people --extras shots/valand-extras.txt --crowd 90 --living 14"
"$compile" scenes/avenyn scenes/valand.gscn $street --detail 60 --mid 150 --reach 700
"$compile" scenes/avenyn scenes/valand-web.gscn $street --detail 45 --mid 120 --reach 500
python3 tools/place.py -535.1,689.7 .974,.2267 < shots/canal-street.txt > shots/canal-extras.txt
street="--season winter --focus -590,730,-535,715,-470,715 --people assets/people --extras shots/canal-extras.txt --crowd 0 --snow .04 --living 8"
"$compile" scenes/canal scenes/canal.gscn $street --detail 72 --mid 180 --reach 700
"$compile" scenes/canal scenes/canal-web.gscn $street --detail 50 --mid 130 --reach 500
street="--season winter --focus -480,905,-540,935,-600,965 --people assets/people --crowd 0 --snow .05 --living 1"
"$compile" scenes/haga scenes/roofs.gscn $street --detail 50 --mid 120 --reach 1100
"$compile" scenes/haga scenes/roofs-web.gscn $street --detail 40 --mid 90 --reach 900
python3 tools/place.py 760.8,1115.5 .61,.79 < shots/gota-street.txt > shots/gota-extras.txt
street="--season winter --focus 730,1077,761,1115,795,1160 --people assets/people --extras shots/gota-extras.txt --crowd 30 --snow .04 --living 10"
"$compile" scenes/gota scenes/gota.gscn $street --detail 80 --mid 200 --reach 900
"$compile" scenes/gota scenes/gota-web.gscn $street --detail 60 --mid 140 --reach 700
python3 tools/place.py -86.5,-616 -.7443,.6678 < shots/harbour-street.txt > shots/harbour-extras.txt
street="--season winter --focus -70,-650,-220,-480 --extras shots/harbour-extras.txt"
"$compile" scenes/harbour scenes/ship.gscn $street --detail 90 --mid 400
"$compile" scenes/harbour scenes/ship-web.gscn $street --detail 60 --mid 170 --reach 900
for place in harbour ship avenyn haga valand canal roofs gota; do dump=$place; [ $place = valand ] && dump=avenyn; [ $place = roofs ] && dump=haga; [ $place = ship ] && dump=harbour; for list in shots flight; do
  case $list in shots) from=shots/$place.txt ;; *) from=shots/flight-$place.txt ;; esac
  python3 tools/along.py scenes/$dump < $from > scenes/$place-$list.txt
done; done
