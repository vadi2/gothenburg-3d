"""Bare rock: the outcrops and cliffs mapped in OpenStreetMap (T01).

Usage: python3 -I pipeline/extract_overture.py data-raw land
       python3 -I pipeline/build_rocks.py data-raw public/data

Writes rocks.json: {rocks: [{r: rings}]}, decimetres like every layer. terrain.js paints them into its map of the woods.
"""
import pathlib, sys
import pyarrow.parquet as pq
import shapely

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
from build_city import CLIP, lines, polys, proj_geom, rings, write

CLIFF = 3.0   # m of rock on either side of a mapped cliff, which is only a line
SMALL = 40    # m2; less than a pixel or so of the map in the game


def main(raw, out):
    found = []
    for r in pq.read_table(pathlib.Path(raw) / "land.parquet", columns=["subtype", "class", "geometry"]).to_pylist():
        if r["subtype"] != "rock" and r["class"] != "cliff":
            continue
        g = proj_geom(shapely.from_wkb(r["geometry"])).intersection(CLIP)
        found += [ln.buffer(CLIFF) for ln in lines(g)] if r["class"] == "cliff" else polys(g)
    whole = shapely.union_all([p.buffer(0) for p in found]).simplify(1.0).intersection(CLIP)
    rocks = [{"r": rings(p)} for p in polys(whole) if p.area > SMALL]
    write(pathlib.Path(out) / "rocks.json", {"rocks": rocks})
    print(f"{len(rocks)} rocks, {whole.area / 1e4:.1f} ha")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
