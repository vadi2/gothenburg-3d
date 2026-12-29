"""The paths and trees in the yard of Rambergsskolan, off the city's aerial photo of 2025 and photographs (T79).

Usage: python3 -I pipeline/ramberg_school.py [DATA_DIR]   (default: public/data)
Run it after build_city.py, build_trees.py and crowns.py; running it again changes nothing. The yard is asphalt from wall to wall (asphalt_yards.py), so the map's footpaths over it go, but for the way in
through the gate; the trees guessed inside it go, and those that stand there come. docs/reference/rambergsskolan.md.
"""
import json, pathlib, sys

from shapely.geometry import Point, Polygon

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import pack

ROUND = [-15783, 9614, -15763, 9770, -15538, 9754, -15514, 9730, -15491, 9711, -15463, 9704, -15438, 9703, -15404, 9708, -15369, 9737, -15349, 9790, -15448, 9959, -15457, 9971, -15467, 9977, -15480, 9977, -15499, 9968,
         -15521, 9953, -15587, 9918, -15635, 9982, -15660, 9995, -15698, 9995, -15774, 9995, -15814, 9993, -15832, 9987, -15847, 9968, -15851, 9889, -15839, 9853, -15843, 9790, -15789, 9783]
PATHS = [  # the points of the map's paths, dm east and north, and the new ones; [] = gone
    (ROUND, []),
    ([-15783, 9614, -15776, 9690], []),  # the asphalt of the gateway is the yard's own: asphalt_yards.py
    ([-15832, 9987, -15849, 10087, -15849, 10219, -15683, 10218, -15685, 10089, -15700, 10056, -15698, 9995], []),
    ([-15789, 9783, -15763, 9770], []),
]
YARD = Polygon([(-1606.5, -967.5), (-1579, -965.6), (-1530, -963), (-1518, -966), (-1523, -988), (-1532, -1003), (-1547, -1022), (-1587, -1023), (-1587, -989), (-1608, -989)])  # m, east and south
TREES = {  # what stands in it: the pollarded limes along the wall, the beech, a slim tree before the arcade
    "pollard": [(-1591.2, -970.2), (-1583.4, -970), (-1554.6, -970.4), (-1548, -970)],
    "old": [(-1567, -987.5)],
    "hornbeam": [(-1575.4, -1016.5)],
}


def main(data):
    roads, moved = json.loads((data / "roads.json").read_text(encoding="utf-8")), 0
    for old, new in PATHS:
        for s in [s for s in roads["segments"] if s["p"] == old]:
            moved += 1
            if new:
                s["p"] = new
                s.pop("e", None)  # its far end meets no other path now, see road_ends.py
            else:
                roads["segments"].remove(s)
    if moved:
        pack.write_layer(data / "roads.json", roads)
    layer = json.loads((data / "trees.json").read_text(encoding="utf-8"))
    trees, gone, come = layer["trees"], 0, 0
    for kind, flat in trees.items():
        mine = {(round(x * 10), -round(z * 10)) for x, z in TREES.get(kind, [])}
        kept = [p for p in zip(flat[::2], flat[1::2]) if p in mine or not YARD.contains(Point(p[0] / 10, -p[1] / 10))]
        new = sorted(mine - set(kept))
        gone, come = gone + len(flat) // 2 - len(kept), come + len(new)
        trees[kind] = [v for p in kept + new for v in p]
    if gone or come:
        pack.write_layer(data / "trees.json", layer)
    print(f"{moved} paths changed, {gone} trees gone, {come} planted")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
