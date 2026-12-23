#!/bin/sh
# The scenes and camera paths of the film, from the dumps in renderer/scenes (see README.md): film-scenes.sh <build folder>
set -e
build="$(cd "$1" && pwd)"; cd "$(dirname "$0")/.."
python3 tools/place.py 640,953 .61,.79 < shots/avenyn-street.txt > shots/avenyn-extras.txt
"$build/gbg-compile" scenes/avenyn scenes/avenyn-film.gscn --season winter --detail 45 --mid 130 --reach 900 --focus 745,1090,690,1022,630,945 \
  --people assets/people --extras shots/avenyn-extras.txt --moving 10 --crowd 75
"$build/gbg-compile" scenes/harbour scenes/harbour.gscn --detail 90 --mid 400 --focus -70,-650,-220,-480
mkdir -p scenes/film
for f in shots/film/*.txt; do
  case "$f" in *harbour*|*sunset*) dump=scenes/harbour ;; *) dump=scenes/avenyn ;; esac
  python3 tools/along.py $dump < "$f" > "scenes/film/$(basename "$f")"
done
