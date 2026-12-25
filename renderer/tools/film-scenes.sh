#!/bin/sh
# The scenes and camera paths of the film, from the dumps in renderer/scenes (see README.md): film-scenes.sh <build folder>
set -e
build="$(cd "$1" && pwd)"; cd "$(dirname "$0")/.."
python3 tools/place.py 640,953 .61,.79 < shots/avenyn-street.txt > shots/avenyn-extras.txt
"$build/gbg-compile" scenes/avenyn scenes/avenyn-film.gscn --season winter --detail 66 --mid 160 --reach 900 --focus 745,1090,690,1022,630,945 \
  --people assets/people --extras shots/avenyn-extras.txt --moving 10 --crowd 75
"$build/gbg-compile" scenes/harbour scenes/harbour.gscn --detail 90 --mid 400 --focus -70,-650,-220,-480
python3 tools/place.py 640,953 .61,.79 < shots/valand-film-street.txt > shots/valand-film-extras.txt
"$build/gbg-compile" scenes/avenyn scenes/valand-film.gscn --season winter --detail 60 --mid 150 --reach 700 --focus 598,902,622,925 \
  --people assets/people --extras shots/valand-film-extras.txt --moving 10 --crowd 60 --guests 2
python3 tools/place.py -561,976 .9965,.083 < shots/haga-street.txt > shots/haga-extras.txt
"$build/gbg-compile" scenes/haga scenes/haga-film.gscn --season winter --detail 80 --mid 200 --reach 600 --focus -687,951,-561,976,-430,987 \
  --people assets/people --extras shots/haga-extras.txt --moving 10 --crowd 0
"$build/gbg-compile" scenes/haga scenes/haga-snow-film.gscn --season winter --detail 40 --mid 100 --reach 600 --focus -687,951,-561,976,-430,987 \
  --people assets/people --extras shots/haga-extras.txt --moving 12 --crowd 0 --snow .055
python3 tools/place.py -535.1,689.7 .974,.2267 < shots/canal-street.txt > shots/canal-extras.txt
"$build/gbg-compile" scenes/canal scenes/canal-film.gscn --season winter --focus -590,730,-535,715,-470,715 \
  --people assets/people --extras shots/canal-extras.txt --crowd 0 --snow .04 --moving 8 --detail 66 --mid 160 --reach 700
"$build/gbg-compile" scenes/haga scenes/roofs-film.gscn --season winter --focus -480,905,-540,935,-600,965 --people assets/people --crowd 0 --snow .05 --moving 11 --detail 50 --mid 120 --reach 1100
python3 tools/place.py 760.8,1115.5 .61,.79 < shots/gota-street.txt > shots/gota-extras.txt
"$build/gbg-compile" scenes/gota scenes/gota-film.gscn --season winter --focus 730,1077,761,1115,795,1160 \
  --people assets/people --extras shots/gota-extras.txt --crowd 30 --snow .04 --moving 10 --detail 80 --mid 200 --reach 900
python3 tools/place.py -86.5,-616 -.7443,.6678 < shots/harbour-street.txt > shots/harbour-extras.txt
"$build/gbg-compile" scenes/harbour scenes/ship-film.gscn --season winter --detail 90 --mid 400 --focus -70,-650,-220,-480 --extras shots/harbour-extras.txt
mkdir -p scenes/film
for f in shots/film/*.txt; do
  case "$f" in *harbour*|*ship*|*sunset*|*mist*) dump=scenes/harbour ;; *haga*|*roofs*) dump=scenes/haga ;; *canal*) dump=scenes/canal ;; *gota*) dump=scenes/gota ;; *) dump=scenes/avenyn ;; esac
  python3 tools/along.py $dump < "$f" > "scenes/film/$(basename "$f")"
done
