"""The fences round sports pitches and in parks, from the City of Gothenburg's survey (T46). src/features/cemetery-walls.js draws them.

Usage: python3 -I pipeline/park_fences.py [RAW_DIR] [DATA_DIR]    (defaults: data-raw public/data; needs numpy, pyproj, pyshp, shapely, tifffile)
Source: Baskarta SHP (lines "Staket"), Göteborgs Stad, CC0, no account needed. It says where a fence stands, not how high it is or what it is
made of: HIGH and LOW are usual heights, and all of them are mesh. Not in it: what other layers or scripts fence already (NOT_HERE).
Run it after cemetery_walls.py and pitches.py. Writes park-fences.json: fences [{h: height, p: [x, y, ...]}], all in decimetres.
"""
import json, pathlib, sys

import numpy as np
import shapely

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
from animal_park import LOW as CHILDRENS_ZOO, TALL as ANIMAL_PARK
from cemetery_walls import SHORTEST, cut, dm, flat, lines3, outline, thin

SPORTS, PARKS = {"pitch", "track", "stadium", "recreation_ground"}, {"park", "garden", "dog_park", "golf_course"}
NOT_HERE = {"cemetery": 5, "grave_yard": 5, "kindergarten": 2, "allotments": 2, "playground": 2, "zoo": 1}  # m around
ROUND = 5                           # m from the edge of a pitch to its fence
CAGE, FIELD, LOW = 3.0, 2.0, 1.2    # m: round a small court, round a large pitch, elsewhere in a park
LARGE = 2500                        # m2


def main(raw="data-raw", out="public/data"):
    raw, out = pathlib.Path(raw), pathlib.Path(out)
    layer = lambda name: json.loads((out / f"{name}.json").read_text())
    land = [(l["c"], outline(l["r"])) for l in layer("landuse")["landuse"]]
    of = lambda kinds, wide=0: shapely.union_all([g for c, g in land if c in kinds]).buffer(wide)
    drawn = [shapely.LineString(np.reshape(f["p"], (-1, 2)) / 10) for f in layer("cemetery-walls")["fences"]]
    houses = np.array([outline(b["r"]) for b in layer("buildings")["buildings"]])
    sports, parks = of(SPORTS, ROUND), of(PARKS, 1)
    area = sports.union(parks).difference(shapely.union_all([of({c}, wide) for c, wide in NOT_HERE.items()] + [ANIMAL_PARK, CHILDRENS_ZOO] + [g.buffer(1) for g in drawn]))
    area = area.difference(shapely.union_all(houses[shapely.intersects(houses, area)]).buffer(0.3))
    shapely.prepare(area)
    pitches = [g for c, g in land if c == "pitch"]
    small, large = [shapely.union_all([g for g in pitches if (g.area > LARGE) == big]).buffer(ROUND) for big in (False, True)]
    fences = []
    for line in lines3(raw, "Staket"):
        if not shapely.intersects(area, flat(line)):
            continue
        for p in cut(line, area):
            g = flat(p)
            if g.length < SHORTEST:
                continue
            on = lambda a: g.intersection(a).length > 0.5 * g.length
            high = CAGE if on(small) else FIELD if on(large) else LOW
            fences.append({"h": round(high * 10), "p": dm(thin(p, high=99)[:, :2])})
    path = out / "park-fences.json"
    path.write_text(json.dumps({"fences": sorted(fences, key=lambda f: f["p"])}, separators=(",", ":")))
    for h in sorted({f["h"] for f in fences}):
        rows = [shapely.LineString(np.reshape(f["p"], (-1, 2)) / 10).length for f in fences if f["h"] == h]
        print(f"{h / 10} m high: {len(rows)} fences, {sum(rows) / 1e3:.1f} km")
    print(f"{path.stat().st_size / 1e3:.0f} kB")


if __name__ == "__main__":
    main(*sys.argv[1:])
