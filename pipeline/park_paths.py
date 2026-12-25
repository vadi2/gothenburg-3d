"""Paths and drives in parks, cemeteries and woods as wide as they are (T46).

Usage: python3 -I pipeline/park_paths.py [RAW_DIR] [DATA_DIR]    (defaults: data-raw public/data; needs numpy and shapely)
RAW_DIR holds kerbs.json of extract_layout.py: the edges of paths and carriageways that the city has measured (Baskarta, Göteborgs Stad, CC0).
Without "w" the game draws a footpath 2.4 m wide, a trodden path 1.8 m and a drive 4 m. "w" (dm) becomes the distance between the edges to both sides,
where both are found along most of the path, but it widens no path into a house. Those that have a width keep it (cycle_paths.py), so a second run changes nothing. The line stays where it is.
Run it after cycle_paths.py.
"""
import collections, json, pathlib, sys

import numpy as np
import shapely

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
from cycle_paths import Lines, line_of, marks
from street_room import outlines

GREEN = {"park", "garden", "cemetery", "grave_yard", "wood", "forest", "nature_reserve", "recreation_ground", "village_green"}
USUAL = {"footway": 2.4, "path": 1.8, "service": 4.0}  # m, road-width.js
MOST = {"footway": 7.0, "path": 5.0, "service": 9.0}   # m: beyond is a square or a yard
REACH = 6.0     # m from the middle to an edge
ASKEW = 1.5     # m that the line may lie off the middle, or one of the edges is another path's
SPILL = 1.0     # m: where the line lies off the middle, the path does not reach further than half of this beyond its nearer edge
LEAST = 1.2     # m
FOUND = 0.6     # of the places along a path where both edges are
STEP = 3        # dm: fewer different widths make a smaller file
SAME = 0.4      # m: no other width than the usual for less


def width(line, edges, kind):
    at = marks(line)
    both = [(a, b) for a, b in ((edges.beside(m, 1, REACH), edges.beside(m, -1, REACH)) for m in at) if a and b and abs(a - b) < 2 * ASKEW]
    if len(both) < max(1, FOUND * len(at)):
        return None
    w = float(np.median([min(a + b, 2 * min(a, b) + SPILL) for a, b in both]))
    return w if LEAST <= w <= MOST[kind] and line.length > 2 * w else None  # a short piece lies between the edges of what it joins


def carry_on(segments, unknown):
    """A piece without edges that goes on from a measured one, with no other path at that end, is as wide as it. Returns how many."""
    ends = collections.defaultdict(list)
    for s in segments:
        if s["t"] == "road":
            for i in range(0, len(s["p"]), 2):
                ends[tuple(s["p"][i:i + 2])].append(s)
    todo, count = list(unknown), 0
    while todo:
        found = []
        for s in todo:
            beside = [o for e in (s["p"][:2], s["p"][-2:]) if len(ends[tuple(e)]) == 2 for o in ends[tuple(e)] if o is not s and o["c"] == s["c"] and "w" in o and e in (o["p"][:2], o["p"][-2:])]
            if beside:
                found.append((s, min(o["w"] for o in beside)))
        for s, w in found:
            s["w"] = w
        count += len(found)
        todo = [s for s in todo if "w" not in s] if found else []
    return count


def out_of_houses(mine, houses):
    """No path becomes wider than its room to the nearest wall. One that has less than its usual width there keeps that. Returns how many."""
    tree, count = shapely.STRtree(houses), 0
    for s, line in mine:
        old = round(USUAL[s["c"]] * 10)
        room = 2 * tree.query_nearest(line, return_distance=True, all_matches=False)[1][0]
        most = max(old, int(room * 10))
        if s.get("w", 0) > most:
            count += 1
            if most > old:
                s["w"] = most
            else:
                del s["w"]
    return count


def main(raw, data):
    layer = json.loads((data / "roads.json").read_text())
    green = [shapely.Polygon(np.reshape(a["r"][0], (-1, 2)) / 10) for a in json.loads((data / "landuse.json").read_text())["landuse"] if a["c"] in GREEN]
    trees = shapely.STRtree(green)
    mine = []
    for s in layer["segments"]:
        if s["t"] != "road" or s["c"] not in USUAL or "w" in s or s.get("sc") or s.get("br") or s.get("tu") or s.get("lv"):
            continue
        line = line_of(s["p"], 0.1)
        spots = shapely.line_interpolate_point(line, [0.1, 0.3, 0.5, 0.7, 0.9], normalized=True)
        if len(set(trees.query(spots, predicate="within")[0])) >= 3:
            mine.append((s, line))
    near = shapely.STRtree([line for _, line in mine])
    lines = [line_of(g) for _, _, g in json.loads((raw / "kerbs.json").read_text())]
    lines = [lines[i] for i in sorted(set(near.query(lines, predicate="dwithin", distance=REACH)[0]))]
    edges, km, unknown = Lines(lines), collections.Counter(), []
    for s, line in mine:
        w = width(line, edges, s["c"])
        km[s["c"], "not known" if w is None else "as usual" if abs(w - USUAL[s["c"]]) < SAME else "wider" if w > USUAL[s["c"]] else "narrower"] += line.length / 1000
        if w is None:
            unknown.append(s)
        elif abs(w - USUAL[s["c"]]) >= SAME:
            s["w"] = STEP * round(w * 10 / STEP)
    more = carry_on(layer["segments"], unknown)
    houses = outlines(json.loads((data / "buildings.json").read_text())["buildings"])
    held = out_of_houses(mine, houses)
    pack.write_layer(data / "roads.json", layer)
    print(f"{more} more from the path that they go on from;", f"{held} held back by a house;", {" ".join(k): round(v, 1) for k, v in sorted(km.items())}, "km")


if __name__ == "__main__":
    main(*(pathlib.Path(a) for a in (sys.argv[1:] + ["data-raw", "public/data"][len(sys.argv) - 1:])))
