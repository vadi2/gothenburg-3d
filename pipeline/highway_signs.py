"""Where the direction signs over the highways stand, and what they say (T24).

Usage: python3 -I pipeline/highway_signs.py data-raw/segments.parquet public/data/highway-signs.json

The map (OpenStreetMap through Overture) records for the forks of highways where each branch leads, as the real signs
say. This makes one gantry per fork, ahead of it, with a panel per branch from left to right:
[x, y, dx, dy, link, [[turn, [road numbers], [places]], ...]], x and y in dm, (dx, dy) the way the traffic goes in 1/100,
link 1 on a ramp, turn -1, 0 or 1. Shops and firms are left out: no brands in the game.
"""
import json, math, re, sys

import numpy as np
import pyarrow.parquet as pq
import shapely

AHEAD, LEAST, APART = 90.0, 25.0, 130.0  # m before the fork, at least; between two gantries that say the same
FIRMS = {"burger king", "skf"}
SPELL = {"odinsplatsen": "Odinsplatsen", "Kungssten": "Kungsten", "Kungsstens Industriområde": "Kungstens ind.omr.", "Kallebäk": "Kallebäck",
         "Fredrikshavn": "Fredrikshamn", "Delsjöområdet": "Delsjöomr.", "Chapmans torg": "Chapmans Torg", "Kallebäck teknikpark": "Kallebäck", "Frölunda Torg": "Frölunda"}
NUMBER = re.compile(r"^\|?(e ?)?(\d+)( [NSVÖ])?$", re.I)


def labels(d):
    """The road numbers (E roads first) and the places of one branch."""
    numbers, places = set(), []
    for l in d["labels"]:
        for v in l["value"].split(":"):
            m = NUMBER.match(v.strip())
            if m:
                n = int(m[2])
                numbers.add(("E " if m[1] or n in (6, 20, 45) else "") + str(n))
            elif v.lower() not in FIRMS:
                v = SPELL.get(v, v)
                if v not in places:
                    places.append(v)
    return sorted(numbers, key=lambda n: (n[0] != "E", int(n.split()[-1]))), places


def main(raw, out):
    from build_city import M_PER_DEG_LAT, M_PER_DEG_LON, ORIGIN as origin, BBOX, proj_geom
    import future_roads
    rows = [r for r in pq.read_table(raw).to_pylist() if r["class"] and r["geometry"]]
    scale = np.array([M_PER_DEG_LON, M_PER_DEG_LAT])
    future = future_roads.ids([(r, proj_geom(shapely.from_wkb(r["geometry"]))) for r in rows])
    line = {}
    for r in rows:
        if r["id"] not in future and (r["class"] in ("motorway", "trunk") or r["subclass"] == "link"):
            line[r["id"]] = (r, (shapely.get_coordinates(shapely.from_wkb(r["geometry"])) - np.array(origin)) * scale)
    into = {}
    for r, xy in line.values():
        into.setdefault(tuple(np.round(xy[-1], 1)), []).append(xy)

    def back(xy, want):
        """The point `want` m before the end of a road, or as far back as there is only one way to come from."""
        pts, length = [xy[-1]], 0.0
        while True:
            for q in xy[-2::-1]:
                step = math.dist(q, pts[-1])
                if length + step >= want:
                    f = (want - length) / step
                    p = pts[-1] + (q - pts[-1]) * f
                    return p, (pts[-1] - q) / step, want
                length += step
                pts.append(q)
            before = into.get(tuple(np.round(xy[0], 1)), [])
            if len(before) != 1 or length > want:
                return pts[-1], (pts[-2] - pts[-1]) / math.dist(pts[-2], pts[-1]), length
            xy = before[0]

    signs = []
    for r, xy in line.values():
        if r["class"] not in ("motorway", "trunk") or not r["destinations"]:
            continue
        end = r["connectors"][-1]["connector_id"]
        ways = {}
        for d in r["destinations"]:
            to = line.get(d["to_segment_id"])
            if d["to_segment_id"] == r["id"] or d["to_connector_id"] != end or not to or d["when"] and d["when"].get("heading") == "backward":
                continue
            ways[d["to_segment_id"]] = (to, labels(d))
        fork = [v for v in line.values() if v[0]["id"] != r["id"] and v[0]["connectors"][0]["connector_id"] == end]
        ways = {k: v for k, v in ways.items() if v[1][0] or v[1][1]}
        if len(fork) < 2 or not ways:
            continue
        here = xy[-1] - back(xy, 15)[0]

        def turn(o):
            """How far to the left (+) a branch leads, seen 40 m on."""
            q = o[1][-1]
            run = 0.0
            for a, b in zip(o[1], o[1][1:]):
                run += math.dist(a, b)
                if run > 40:
                    q = b
                    break
            v = q - xy[-1]
            return math.atan2(here[0] * v[1] - here[1] * v[0], here[0] * v[0] + here[1] * v[1])

        order = sorted(fork, key=turn, reverse=True)
        straight = min(order, key=lambda o: ((o[0]["subclass"] == "link") != (r["subclass"] == "link"), abs(turn(o))))
        at = next(i for i, o in enumerate(order) if o is straight)
        panels = []
        for i, o in enumerate(order):
            if o[0]["id"] in ways:
                numbers, places = ways[o[0]["id"]][1]
                panels.append([(i > at) - (i < at), numbers[:4], places[:3]])
        p, u, far = back(xy, AHEAD)
        if len(panels) > 1 and all(q[1:] == panels[0][1:] for q in panels):
            continue  # the same both ways helps nobody
        if far < LEAST or not (BBOX[0] < p[0] / scale[0] + origin[0] < BBOX[2] and BBOX[1] < p[1] / scale[1] + origin[1] < BBOX[3]):
            continue
        signs.append([round(p[0] * 10), round(p[1] * 10), round(u[0] * 100), round(u[1] * 100), int(r["subclass"] == "link"), panels])
    # The same words twice within sight: the first is enough.
    signs.sort(key=lambda s: (-len(s[5]), s[0], s[1]))
    kept = []
    for s in signs:
        if all(math.dist(s[:2], k[:2]) > APART * 10 or s[2] * k[2] + s[3] * k[3] < 7000 or s[5] != k[5] for k in kept):
            kept.append(s)
    with open(out, "w") as f:
        f.write('{"signs":[\n' + ",\n".join(json.dumps(s, ensure_ascii=False, separators=(",", ":")) for s in kept) + "\n]}\n")
    print(len(signs), "forks,", len(kept), "gantries")


if __name__ == "__main__":
    sys.path.insert(0, __file__.rsplit("/", 1)[0])
    main(*sys.argv[1:3])
