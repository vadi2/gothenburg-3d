"""The small streets, lanes and paths of a place beyond the old edge whose houses come from western_villas.py: outskirts.js draws the larger ones, and has the rest as a smudge on the ground (T51).

Usage: python3 -I pipeline/far_small_streets.py RAW_DIR DATA_DIR PLACE [PLACE ...]    (after far_layers.py; what is downloaded stays in RAW_DIR/mapped)
Source: OpenStreetMap, © its contributors (ODbL): the middle of each street and path. How wide each kind is: as in build_outskirts.py. Drives are far_paving.py's: run it after this, so that its slabs stop at the lanes.
Writes src/yards/far/<place>-lanes.js: streets and the lanes of car parks to YARDS, paved walks to LINES, as they may cross a lawn that is drawn, the paths in the woods to GRAVEL; the trees that stand in one to FELLED.
"joined" in pipeline/far/<place>.json, ["Name of a street", ...]: only these are laid, no walks and no paths: where far_paving.py found pieces of a lane, and they are to be one lane. Without the key: all.
"walked" in pipeline/far/<place>.json, [[x0, z0, x1, z1], ...]: the walks there are traced by hand already. A place of mapped_places.py has its streets from there: "streets". The first of real streets (roads.json, T45) make this file needless there.
"""
import json, pathlib, sys, types

import numpy as np
import shapely

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))  # -I leaves the script's folder out
import far_layers
from build_outskirts import STREETS
from far_gardens import outskirts
from far_paving import laid
from mapped_places import TILE, TRAIL, WALK, WALKS, felled, fetch_map

AISLE = 5.2      # m between two rows of cars
ASPHALT = "#8f897f"  # of the walks: old and pale
SOFT = {"unpaved", "compacted", "fine_gravel", "gravel", "ground", "dirt", "earth", "grass", "sand", "mud", "rock", "wood", "woodchips"}  # surfaces in OpenStreetMap
AROUND = 60      # m that is asked for round a place
kinds = list(STREETS)


def boxes(rows):
    return shapely.union_all([shapely.box(x0, -z1, x1, -z0) for x0, z0, x1, z1 in rows])


def main(raw, data, *places):
    raw, data = pathlib.Path(raw), pathlib.Path(data)
    far_layers.main(data)
    houses = [shapely.make_valid(shapely.Polygon(np.reshape(b["r"][0], (-1, 2)) / 10)) for b in json.loads((data / "far-houses.json").read_text())["buildings"]]
    lines, _ = outskirts(data / "outskirts.bin")
    for name in places:
        asked = json.loads((HERE / f"far/{name}.json").read_text())
        area = boxes(asked["boxes"])
        solid = shapely.union_all([h for h in houses if h.intersects(area)]).buffer(0.05)
        drawn = shapely.union_all([line.buffer(STREETS[kinds[k]] / 2 - 0.3, cap_style="flat") for k, _, line in lines if k < kinds.index("path") and line.intersects(area)])
        streets, walks, trails = [], [], []
        for t, points in fetch_map(raw / f"mapped/{name}.osm", *(round(v) for v in area.buffer(AROUND).bounds))[0]:
            kind = t.get("highway")
            if not kind or len(points) < 2 or "tunnel" in t or t.get("service") == "driveway":
                continue
            if "joined" in asked and t.get("name") not in asked["joined"]:
                continue
            line = shapely.LineString(points)
            if t.get("service") == "parking_aisle":
                streets.append(line.buffer(AISLE / 2, cap_style="flat"))
            elif kind in STREETS and kind not in ("path", "walk"):
                streets.append(line.buffer(STREETS[kind] / 2))
            elif kind in WALKS | {"path", "track"}:
                paved = t["surface"] not in SOFT if "surface" in t else kind in WALKS
                (walks if paved else trails).append(line.buffer((WALK if paved else TRAIL) / 2))
        clean = lambda shape, *off: shape.intersection(area).difference(shapely.union_all([drawn, solid, *off])).simplify(0.1).buffer(-0.15, join_style="mitre").buffer(0.15, join_style="mitre")
        tar = clean(shapely.union_all(streets))
        if "joined" in asked:  # beside a street that is drawn no slivers
            tar = tar.buffer(-1, join_style="mitre").buffer(1, join_style="mitre")
        by_hand = boxes(asked.get("walked", []))
        paths = clean(shapely.union_all(walks), tar, by_hand)
        loose = clean(shapely.union_all(trails), tar, paths, by_hand, shapely.transform(laid(name), lambda q: q * [1, -1]))  # gravel and slabs lie equally high
        x0, y0, x1, y1 = area.bounds
        tiles = [shapely.box(x, y, x + TILE, y + TILE) for x in np.arange(x0, x1, TILE) for y in np.arange(y0, y1, TILE)]
        rings = lambda p: [[[round(x, 1), round(-y, 1)] for x, y in r.coords[:-1]] for r in (p.exterior, *p.interiors)]
        parts = lambda shape, *before: "".join(f"  {json.dumps([*before, *rings(p)], separators=(',', ':')).replace('.0,', ',').replace('.0]', ']')},\n" for t in tiles for p in shapely.get_parts(shape.intersection(t)) if p.geom_type == "Polygon" and p.area > 1.5)
        gone = felled(types.SimpleNamespace(data=data), shapely.union_all([tar, paths, loose]).buffer(0.4))
        text = (f"// Small streets, walks and woodland paths of {name}, after OpenStreetMap (ODbL). Written by pipeline/far_small_streets.py, not by hand. Which lists there are: src/yards/far.js.\n"
                f"export const YARDS = [\n{parts(tar)}];\nexport const LINES = [\n{parts(paths, ASPHALT)}];\nexport const GRAVEL = [\n{parts(loose)}];\nexport const FELLED = {json.dumps(gone)};\n")
        (HERE.parent / f"src/yards/far/{name}-lanes.js").write_text(text)
        print(f"{name}: {tar.area:.0f} m2 of streets, {paths.area:.0f} of walks, {loose.area:.0f} of paths, {len(gone)} trees in them, {len(text) // 1000} KB")


if __name__ == "__main__":
    main(*sys.argv[1:])
