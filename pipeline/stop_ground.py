"""The ground under the roofs at the tram stops, and from there to the platform: asphalt, added to public/data/car-parks.json (T10).

Usage: python3 -I pipeline/stop_ground.py public/data          after car_park_ground.py and asphalt_yards.py, as often as you like
It first takes out its own areas, which it knows by their place. Has a roof or a track moved? Then run those two first, or the old ground stays.
Does car-parks.json conflict? Take the one from main and run this.
Without it people wait in the grass there: the map has the roofs, but not what they stand on. Houses, squares, streets and rails are cut out.
"""
import json, pathlib, sys
from shapely import affinity
from shapely.ops import nearest_points, unary_union
from shapely.strtree import STRtree

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from build_city import dm
from car_park_ground import STREETS, line, polygons, shape

AT_TRACK = 12         # m from a roof to the middle of a track, at most: farther away it belongs to something else
AROUND = 0.7          # m that the ground reaches beyond the roof
TRACK = 1.5           # m from the middle of a track to the kerb, as in tram-platforms.js
PAVEMENT = 2.1        # m of it in STREETS; where there is one it lies above this ground, and often there is none
HARD = {"plaza", "pedestrian", "asphalt", "gravel", "playground", "pitch", "flowerbed"}  # these are drawn already
LEAST, THIN = 4, 0.3  # m2; m: half the width of slivers that go


def main(out):
    out = pathlib.Path(out)
    read = lambda name, key: json.loads((out / f"{name}.json").read_text(encoding="utf-8"))[key]
    houses = read("buildings", "buildings")
    roofs = [shape(b["r"]) for b in houses if b.get("c") == "shelter" and len(b["r"][0]) == 8]
    roads = [s for s in read("roads", "segments") if not s.get("tu") and not s.get("br") and len(s["p"]) >= 4]
    trams = STRtree([line(s) for s in roads if s["c"] == "tram"])
    zones = []
    for roof in roofs:
        track = trams.geometries[trams.nearest(roof)]
        if track.distance(roof) > AT_TRACK:
            continue
        ground = roof.buffer(AROUND, join_style="mitre")
        a, b = nearest_points(ground, track)
        zones.append((roof, unary_union([ground, affinity.translate(ground, b.x - a.x, b.y - a.y)]).convex_hull))
    ours = unary_union([z for _, z in zones])

    cut = [shape(b["r"]) for b in houses if b.get("c") not in ("roof", "shelter")]
    cut += [shape(a["r"]) for a in read("landuse", "landuse") if a["c"] in HARD]
    cut += [shape(w["r"]) for w in read("water", "water") if w.get("r")]
    cut += [line(s).buffer(TRACK if s["t"] == "rail" else STREETS[s["c"]] - PAVEMENT, cap_style="flat") for s in roads if s["t"] == "rail" or s["c"] in STREETS]
    kept = [a for a in read("car-parks", "areas") if shape(a).difference(ours.buffer(0.2)).area > 0.5]
    cut = unary_union([g for g in cut + [shape(a) for a in kept] if g.intersects(ours)])
    # Only what hangs together with a roof: across the street from it nobody waits.
    left = ours.difference(cut).buffer(-THIN, join_style="mitre").buffer(THIN, join_style="mitre").simplify(0.1)
    under = unary_union([r for r, _ in zones])
    parts = [p.normalize() for p in polygons(left) if p.area >= LEAST and p.intersection(under).area > 1]
    areas = sorted(kept + [[dm(list(r.coords)[:-1]) for r in (p.exterior, *p.interiors)] for p in parts])
    (out / "car-parks.json").write_text('{"areas":[\n' + ",\n".join(json.dumps(a, separators=(",", ":")) for a in areas) + "\n]}\n", encoding="utf-8")
    print(f"{len(zones)} roofs by the tracks, {len(parts)} areas under them ({sum(p.area for p in parts):.0f} m2), {len(areas)} in all")


if __name__ == "__main__":
    main(*sys.argv[1:2])
