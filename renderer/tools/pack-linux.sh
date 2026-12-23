#!/bin/sh
# Puts the Linux download together: pack-linux.sh <build folder> <out>
set -e
here=$(cd "$(dirname "$0")/.." && pwd); mkdir -p "$2/assets/skies" "$2/places"
cp "$1/gbg-view" "$1/gbg-render" "$2/"
for p in harbour avenyn haga valand canal roofs gota ship; do cp "$here/scenes/$p.gscn" "$here/scenes/$p-shots.txt" "$here/scenes/$p-flight.txt" "$2/places/"; done
cp -r "$here/assets/textures" "$2/assets/"
for s in clouds evening bluehour; do cp "$here/assets/skies/$s.hdr" "$2/assets/skies/"; done
cat > "$2/start.sh" <<'S'
#!/bin/sh
# start.sh [avenyn|harbour|haga|valand|canal|roofs|gota|ship] [options]
# Options: --full (whole screen), --fly (start with the flight), --bench (measures this computer), --window 1600x670
cd "$(dirname "$0")" || exit 1
case "$1" in avenyn|harbour|haga|valand|canal|roofs|gota|ship) place=$1; shift ;; *) place=avenyn ;; esac
exec ./gbg-view --scene places/$place.gscn --shots places/$place-shots.txt --flight places/$place-flight.txt "$@"
S
chmod +x "$2/start.sh" "$2/gbg-view" "$2/gbg-render"
