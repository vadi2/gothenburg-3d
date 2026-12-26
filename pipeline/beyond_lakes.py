"""The lakes and ponds beyond the edge of the map, with their real shores and islands: far-lakes.json, for src/features/outskirts/lakes.js.

Usage: python3 -I pipeline/beyond_lakes.py [RAW_DIR] [DATA_DIR]   (defaults: data-raw public/data)
Run after extend_water.py: what water.json has already is left out. In the ground map of build_outskirts.py a lake is only a patch of
colour, 8 m to the pixel; that stays, as the ground that shows along the shore.
The heights there are the radar's, metres off on water and sloping up to the shore: under a lake all points of both height grids, terrain.bin
and outskirts.bin, get one height. In the first, where one can ride, the points just outside the shore come down to it too, so that the water
lies level up to its edge. Those beside a house, or a street with a bed of its own (terrain-fine.bin), stay as they are. Running it twice changes nothing; if one of the two
conflicts in a merge, take the one from main and run this again.
"""
import gzip, json, pathlib, sys
import numpy as np
import shapely

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
from build_city import CLIP, polys, rings
from build_outskirts import AROUND, fetch, read_heights, table
from build_terrain import pack_heights
from level_streets import pack

STILL = {"pond", "lake", "reservoir", "water", "basin", "canal", "reflecting_pool"}
LEAST = 60    # m2: smaller ones are puddles
ISLAND = 12   # m2
OVER = 1.0    # m by which a lake that begins in water.json goes on under it, so that no ground shows between the two
DRY = 3       # m from the middle of a street to the water, at least
FINE, FAR, COARSE = 0.4, 600, 1.5  # m a shore may be simplified by up to FAR m from the play area, and beyond


SHARE = 0.25  # of the heights under a lake, how many lie lower than its water: those near the shore are too high
BESIDE = 24   # m between a house and a point of the height grid that may move


def shape(rings):
    return shapely.make_valid(shapely.Polygon(*(lambda o, *h: (o, h))(*[np.reshape(r, (-1, 2)) / 10 for r in rings])))


def level(data, lakes):
    """Lays the ground under every lake level, in terrain.bin and in outskirts.bin."""
    T, terrain, outer = json.loads((data / "terrain.json").read_text()), gzip.decompress((data / "terrain.bin").read_bytes()), gzip.decompress((data / "outskirts.bin").read_bytes())
    at = outer.index(b"\n") + 1
    O = json.loads(outer[:at])
    near = shapely.STRtree([shapely.Polygon(np.reshape(b["r"][0], (-1, 2)) / 10) for b in json.loads((data / "buildings.json").read_text())["buildings"]])
    fine = gzip.decompress((data / "terrain-fine.bin").read_bytes())
    beds = np.frombuffer(fine, "<u4", int(np.frombuffer(fine, "<u4", 1)[0]), 8).cumsum()
    fixed = np.zeros((T["rows"], T["cols"]), bool)
    for i in 0, 1:
        for j in 0, 1:
            fixed[beds // T["cols"] + i, beds % T["cols"] + j] = True
    grids = []
    for head, buf in (T, terrain), (O, outer[at:]):
        n = head["rows"] * head["cols"]
        z = np.frombuffer(buf, np.uint8, n).astype(np.int64) | np.frombuffer(buf, np.uint8, n, n).astype(np.int64) << 8
        q = ((z >> 1) ^ -(z & 1)).reshape(head["rows"], head["cols"]).cumsum(0).cumsum(1)
        grids.append((head, q, head["scale"]))
    moved = [0, 0]
    for lake in lakes:
        p, height = shapely.Polygon(lake.exterior), None
        for i, (head, q, scale) in enumerate(grids):
            bank = p if i else p.buffer(1.42 * head["cell"]).difference(CLIP)  # all corners of the squares it touches
            x0, y0, x1, y1 = bank.bounds
            c = np.arange(max(0, int(np.ceil((x0 - head["x0"]) / head["cell"]))), min(head["cols"] - 1, int((x1 - head["x0"]) // head["cell"])) + 1)
            r = np.arange(max(0, int(np.ceil((-y1 - head["z0"]) / head["cell"]))), min(head["rows"] - 1, int((-y0 - head["z0"]) // head["cell"])) + 1)
            c, r = (v.ravel() for v in np.meshgrid(c, r))
            pts = shapely.points(head["x0"] + c * head["cell"], -(head["z0"] + r * head["cell"]))
            ok = shapely.contains(bank, pts)
            c, r, pts = c[ok], r[ok], pts[ok]
            wet = shapely.contains(p, pts)
            if height is None and wet.any():
                height = np.quantile(q[r[wet], c[wet]] * scale, SHARE, method="lower")
            if height is None:
                continue
            free = np.ones(len(c), bool)
            free[near.query(pts, "dwithin", BESIDE)[0]] = False
            new = round(height / scale)
            if not i:
                free &= ~fixed[r, c]
            to = np.where(wet, new, np.minimum(q[r, c], new))[free]
            moved[i] += int((q[r[free], c[free]] != to).sum())
            q[r[free], c[free]] = to
    for name, head_bytes, buf, (head, q, _) in ("terrain.bin", b"", terrain, grids[0]), ("outskirts.bin", outer[:at], outer[at:], grids[1]):
        whole = head_bytes + pack_heights(q.astype("<i2")) + buf[2 * q.size:]
        if whole != head_bytes + buf:
            (data / name).write_bytes(pack(whole))
    print(f"heights under water moved: {moved[0]} in terrain.bin, {moved[1]} in outskirts.bin")


def main(raw, data):
    west, south, east, north = json.loads((data / "meta.json").read_text())["extent_m"]
    fetch(raw / "outer")
    water, play = table(raw, "water"), shapely.box(west, south, east, north)
    has = shapely.union_all([shapely.make_valid(shapely.Polygon([(x / 10, y / 10) for x, y in zip(w["r"][0][::2], w["r"][0][1::2])]))
                             for w in json.loads((data / "water.json").read_text())["water"] if "r" in w])
    area = shapely.box(west - AROUND, south - AROUND, east + AROUND, north + AROUND)
    still = shapely.union_all([g for g, c in zip(water["geometry"], water["class"]) if c in STILL and g.area > 0])
    # Where the city has a street along the shore, the street is right.
    ways = shapely.union_all([shapely.LineString(np.reshape(s["p"], (-1, 2)) / 10).buffer(DRY) for s in json.loads((data / "roads.json").read_text())["segments"] if not s.get("b") and len(s.get("p", ())) > 3 and not CLIP.contains(shapely.LineString(np.reshape(s["p"], (-1, 2)) / 10))])
    still = still.difference(ways)
    lakes = []
    for p in polys(still.intersection(area).difference(shapely.union(CLIP.buffer(-OVER), has.buffer(-OVER)))):
        if p.area < LEAST or p.buffer(-OVER).is_empty:
            continue
        p = shapely.Polygon(p.exterior, [h for h in p.interiors if shapely.Polygon(h).area > ISLAND])
        for q in polys(shapely.simplify(p, FINE if p.distance(play) < FAR else COARSE)):
            lakes.append({"r": rings(q)})
    lakes.sort(key=lambda w: (w["r"][0][0], w["r"][0][1]))
    level(data, [shape(w["r"]) for w in lakes])
    out = data / "far-lakes.json"
    out.write_text(json.dumps({"lakes": lakes}, separators=(",", ":")))
    print(f"{len(lakes)} lakes, {sum(len(r) // 2 for w in lakes for r in w['r'])} points, {sum(len(w['r']) - 1 for w in lakes)} islands, {out.stat().st_size / 1000:.0f} kB")


if __name__ == "__main__":
    main(*map(pathlib.Path, (sys.argv[1:] + ["data-raw", "public/data"][len(sys.argv) - 1:])))
