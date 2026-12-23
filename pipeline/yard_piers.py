"""Puts back the two piers of the old Götaverken yard, on which the shipyard cranes stand.

Usage: python3 -I pipeline/yard_piers.py [DATA_DIR]   (default: public/data)
Run after extend_water.py and before build_terrain.py. Overture draws the river straight across them, because in OpenStreetMap
they are piers (man_made=pier) in front of the shore. Outlines: OpenStreetMap ways 246569626 and 246569682 (ODbL), December 2026,
in the metres of build_city.py. Running it twice changes nothing.
"""
import json, pathlib, sys
from shapely.geometry import Polygon
import shapely

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
from build_city import polys, rings

PIERS = [
    [(-951.4, 47.1), (-999.5, 10.5), (-1000.5, 7.7), (-1033.1, -77.2), (-1050.5, -94.3), (-1044.1, -101.4), (-1059.0, -113.9), (-1058.2, -114.6),
     (-1062.9, -118.9), (-1057.4, -125.0), (-1037.1, -108.5), (-1033.9, -112.3), (-1042.6, -133.7), (-1058.6, -149.8), (-1061.7, -148.6),
     (-1063.8, -150.3), (-1062.2, -152.6), (-1054.1, -162.0), (-1044.0, -165.3), (-1047.1, -174.3), (-1041.1, -178.1), (-1037.5, -168.0),
     (-1034.9, -168.5), (-971.0, -3.4)],
    [(-854.4, 22.4), (-877.3, -44.1), (-859.4, -50.5), (-783.3, 162.9), (-797.0, 168.7)],
]
JOIN = 0.6     # m the piers reach into the shore, so that no sliver of water is left between
SLIVER = 30.0  # m2


def main(data):
    path = data / "water.json"
    layer = json.loads(path.read_text())
    # A pier's own thin gangways are left out: bikes would get stuck on them.
    piers = shapely.union_all([Polygon(p).buffer(-2, join_style="mitre").buffer(2 + JOIN, join_style="mitre") for p in PIERS])
    out = []
    for w in layer["water"]:
        shape = [[(x / 10, y / 10) for x, y in zip(q[::2], q[1::2])] for q in w.get("r", [])]
        area = shape and Polygon(shape[0], shape[1:])
        if not area or area.intersection(piers).area < SLIVER:
            out.append(w)
            continue
        left = [p for p in polys(area.difference(piers)) if p.area > SLIVER]
        print(f"{w.get('n')}: {area.area - sum(p.area for p in left):.0f} m2 of pier, in {len(left)} parts")
        out += [{**w, "r": rings(p)} for p in left]
    layer["water"] = out
    path.write_text(json.dumps(layer, separators=(",", ":"), ensure_ascii=False))
    pack.write_bin(path, layer)


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
