"""Say what footpaths are made of (T28).

Usage: python3 -I pipeline/path_surfaces.py RAW_DIR [public/data/roads.json]   sets the surfaces in place
RAW_DIR holds segments.parquet of extract_overture.py.

Overture passes on the surface that people have mapped in OpenStreetMap. This adds "s" to the paths that have one:
1 asphalt, 2 slabs or setts, 3 gravel or earth. src/features/roads.js guesses the others from what is around them.
Paths are found by their place, because separate_tracks.py and the cuts at tunnels and bridges have changed the list since.
build_city.py calls fix(); after running this by hand, run seen_streets.py (7, reddish asphalt) and pack.py too.
"""
import collections, json, math, pathlib, sys

KIND = {"paved": 1, "asphalt": 1, "paving_stones": 2, "gravel": 3, "unpaved": 3, "dirt": 3}
WHICH = {"footway", "path", "bridleway"}
CELL, NEAR = 20.0, 0.6  # m


def fix(segs, raws):
    """raws: (properties, line in m) of every segment of the map. Returns how many got a surface, by kind."""
    grid = collections.defaultdict(set)
    known = [(r, g, r["road_surface"]) for r, g in raws if r["subtype"] == "road" and r.get("class") in WHICH and r.get("road_surface")]
    for k, (_, g, _) in enumerate(known):
        for i in range(int(g.length / 5) + 1):
            p = g.interpolate(min(g.length, i * 5))
            grid[int(p.x // CELL), int(p.y // CELL)].add(k)

    from shapely.geometry import LineString
    def at(point, cls):
        """The kind at a place, 0 where the map does not say."""
        cx, cz = int(point.x // CELL), int(point.y // CELL)
        near = [(known[k][1].distance(point), k) for u in (-1, 0, 1) for v in (-1, 0, 1) for k in grid.get((cx + u, cz + v), ())
                if known[k][0]["class"] == cls]
        d, k = min(near, default=(math.inf, 0))
        if d > NEAR:
            return 0
        t = known[k][1].project(point, normalized=True)
        rule = next((r for r in known[k][2] if not r.get("between") or r["between"][0] <= t <= r["between"][1]), None)
        return KIND.get(rule["value"], 0) if rule else 0

    count = collections.Counter()
    for s in segs:
        if s["t"] != "road" or s["c"] not in WHICH:
            continue  # streets for cars get theirs from street_setts.py
        s.pop("s", None)
        line = LineString([(x / 10, y / 10) for x, y in zip(s["p"][::2], s["p"][1::2])])
        votes = collections.Counter(at(line.interpolate(f, normalized=True), s["c"]) for f in (0.1, 0.3, 0.5, 0.7, 0.9))
        kind, most = votes.most_common(1)[0]
        if kind and most >= 3:
            s["s"] = kind
            count[s["c"], kind] += 1
    return count


def main(raw, path):
    import pyarrow.parquet as pq
    from shapely import wkb
    sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
    from build_city import proj_geom
    data = json.loads(path.read_text())
    raws = [(r, proj_geom(wkb.loads(r["geometry"]))) for r in pq.read_table(raw / "segments.parquet").to_pylist()]
    for (c, kind), n in sorted(fix(data["segments"], raws).items()):
        print(f"{c:10} {['', 'asphalt', 'slabs', 'gravel'][kind]:8} {n}")
    path.write_text(json.dumps(data, separators=(",", ":"), ensure_ascii=False))


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else "public/data/roads.json"))
