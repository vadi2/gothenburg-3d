"""Gives every slab of a paving file its tone in the city's aerial photo of 2025, for the files that no script writes any more (T70). far_paving.py does the same to its own, with "slabs": "photo".

Usage: python3 -I pipeline/slab_tones.py RAW_DIR src/yards/far/<place>-paving.js [...]    (missing photos go to RAW_DIR/west, some 1 MB for 250 m)
Only pieces of PAVED, one a line, that still have the one grey are changed: run it twice and nothing more happens. Source: Ortofoto 2025 by Göteborgs Stad, CC0.
"""
import json, pathlib, re, sys

import shapely

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
from far_paving import SLABS, tones
from western_villas import Photo

PIECE = re.compile(rf'^  \["{SLABS}",(.+)\],$', re.M)
SEAM = 0.05  # m: pieces that touch are one patio, cut where the maker's squares met, and get one tone


def main(raw, *files):
    photo = Photo(pathlib.Path(raw) / "west")
    for path in map(pathlib.Path, files):
        text = path.read_text()
        rings = [json.loads(f"[{m[1]}]")[0] for m in PIECE.finditer(text)]
        if not rings:
            print(f"{path.name}: no piece in {SLABS}")
            continue
        pieces = [shapely.Polygon([(x, -z) for x, z in ring]).buffer(SEAM) for ring in rings]
        yards = list(getattr(union := shapely.union_all(pieces), "geoms", [union]))
        colours = tones(yards, photo)
        fresh = iter([colours[next(k for k, yard in enumerate(yards) if yard.contains(p.representative_point()))] for p in pieces])
        path.write_text(PIECE.sub(lambda m: f'  ["{next(fresh)}",{m[1]}],', text))
        print(f"{path.name}: {len(rings)} pieces in {len(yards)} patios, {len(set(colours))} tones")


if __name__ == "__main__":
    main(*sys.argv[1:])
