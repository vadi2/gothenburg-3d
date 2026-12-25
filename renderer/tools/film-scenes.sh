#!/bin/sh
# The scenes and camera paths of the film, from the dumps in renderer/scenes (see README.md): film-scenes.sh <build folder>
set -e
build="$(cd "$1" && pwd)"; cd "$(dirname "$0")/.."
python3 tools/place.py 640,953 .61,.79 < shots/valand-film-street.txt > shots/valand-film-extras.txt
"$build/gbg-compile" scenes/avenyn scenes/valand-film.gscn --season winter --detail 60 --mid 150 --reach 700 --focus 598,902,622,925 \
  --people assets/people --extras shots/valand-film-extras.txt --moving 10 --crowd 60 --guests 2
mkdir -p scenes/film
python3 tools/along.py scenes/avenyn < shots/film/35-cafe.txt > scenes/film/35-cafe.txt
