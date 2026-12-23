#!/bin/sh
# Puts the Linux download together: pack-linux.sh <build folder> <out>
set -e
here=$(cd "$(dirname "$0")/.." && pwd); mkdir -p "$2/assets/skies"
cp "$1/gbg-view" "$1/gbg-render" "$2/"
cp "$here/scenes/harbour.gscn" "$2/city.gscn"
cp "$here/shots/harbour.txt" "$2/shots.txt"
cp "$here/shots/flight-harbour.txt" "$2/flight.txt"
cp -r "$here/assets/textures" "$2/assets/"
for s in clouds evening bluehour; do cp "$here/assets/skies/$s.hdr" "$2/assets/skies/"; done
cat > "$2/start.sh" <<'S'
#!/bin/sh
# Options: --full (whole screen), --fly (start with the flight), --bench (measures this computer), --window 1600x670
cd "$(dirname "$0")" && exec ./gbg-view "$@"
S
chmod +x "$2/start.sh" "$2/gbg-view" "$2/gbg-render"
