"""Real trees: every tree mapped in OpenStreetMap, and the outlines of woods (T02).

Usage: python3 -I pipeline/extract_overture.py data-raw land land_cover land_use buildings segments infrastructure water
       python3 -I pipeline/build_trees.py data-raw public/data

Writes trees.json and its packed twin trees.bin:
  trees: {kind: [x, y, x, y, ...]}  decimetres like every layer. kind: "broad" | "birch" | "needle" | "any" (not mapped)
  woods: [{r: rings}]               forest and wood, which are only partly mapped tree by tree. After the mapped ones come
                                    those that only satellites have seen (ESA WorldCover 2021, 10 m), see seen_from_space()
  cover: [{r: rings}]               where satellites see mostly trees, and round bare rock, woods or not: yards, parks and cemeteries are leafy there
Mapped tree rows become single trees where nobody has drawn those one by one.
"""
import gzip, json, pathlib, sys
import numpy as np
import pyarrow.parquet as pq
import shapely

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
from build_city import CLIP, lines, polys, proj_geom, rings, write

GRID = 4          # dm; trees are mapped from aerial photos, so finer positions would only cost download size
APART = 1.5       # m; closer than this it is the same tree mapped twice
ROW_STEP = 8.0    # m between the trees of a mapped row
HOUSE = 14.0      # m; nearer to a house than this it is a garden, not a wood
WILD = {"residential", "industrial", "nature_reserve", "strict_nature_reserve", "species_management_area"}  # land uses that can have woods in them
KNOLL = 22        # m; nobody mows or builds right beside bare rock, so a belt of trees this wide stands round it (seen at Dr Linds gata)
# Leafy places that satellites miss, read off air photos (docs/reference), m, north up. At Näckrosen the crowns touch round the court, the
# library and the pond, and only the lawn between them is open. The slope of Skateberget is one belt of trees from the houses down to the street
LEAFY = [
    shapely.Point(1025, -1236).buffer(50), shapely.Point(1102, -1312).buffer(55), shapely.Point(961, -1352).buffer(50),
    shapely.Polygon([(-1938, 12), (-1918, -2), (-1917, -62), (-1904, -72), (-1904, -112), (-1914, -138), (-1934, -166), (-1940, -150),
                     (-1922, -108), (-1938, -84), (-1950, -62), (-1974, -76), (-1962, -40), (-1943, -2)]),
]
STREET = {"motorway": 13, "trunk": 11, "primary": 9, "secondary": 8, "tertiary": 7, "path": 0, "footway": 0, "steps": 0, "track": 0, "bridleway": 0, "cycleway": 0}  # m kept free from the middle; others 6
TILE = 640        # dm; trees are stored tile by tile, so that the steps between them stay small


def kind(tags):
    name = " ".join(tags.get(k, "") for k in ("genus", "species", "taxon", "species:sv", "genus:sv")).lower()
    if "betula" in name or "björk" in name:
        return "birch"
    if tags.get("leaf_type") == "needleleaved":
        return "needle"
    return "broad" if tags.get("leaf_type") == "broadleaved" or name.strip() else "any"


def paving(out):
    """Where the game draws yards and squares as paving (build_terrain.py): ferns and forest floor would look silly there."""
    head = json.loads((pathlib.Path(out) / "terrain.json").read_text())
    p, side = head["paved"], head["cell"] * head["paved"]["step"]
    share = np.frombuffer(gzip.decompress((pathlib.Path(out) / "terrain.bin").read_bytes())[-p["cols"] * p["rows"]:], np.uint8).reshape(p["rows"], p["cols"]) >> 4
    row, col = np.nonzero(share > 5)  # of 15
    x, y = head["x0"] + col * side, -head["z0"] - row * side
    return shapely.union_all(shapely.box(x - side / 2, y - side / 2, x + side / 2, y + side / 2))


def seen_from_space(raw, out, mapped):
    """Two lists of shapes, from the tree cover seen from space, the ground round bare rock, and air photos: woods, where the map says
    neither wood nor anything else that would keep the ground open; and all of it, less what is certainly bare, for yards and parks."""
    def read(name, *columns):
        for r in pq.read_table(pathlib.Path(raw) / f"{name}.parquet", columns=["geometry", *columns]).to_pylist():
            g = proj_geom(shapely.from_wkb(r["geometry"])).intersection(CLIP)
            if not g.is_empty:
                yield g, *(r[c] for c in columns)
    area = lambda g: g.geom_type.endswith("Polygon")
    cover = [g for g, kind, map_ in read("land_cover", "subtype", "cartography") if kind == "forest" and map_["max_zoom"] >= 15]
    bare = [g for g, c in read("land", "class") if area(g) and c in ("bare_rock", "beach", "sand")]
    bare += [g for g, c in read("infrastructure", "class") if area(g) and c in ("parking", "bridge", "platform", "pier", "quay")]
    taken = mapped + bare + [paving(out)]
    wild = [shapely.union_all([g for g, c in read("land", "class") if area(g) and c == "bare_rock"]).buffer(KNOLL, 4)]
    # Lawns between houses are drawn as grass on the map; where a photo shows crowns touching, they don't count.
    lawns = [g for g, c in read("land_use", "class") if area(g) and c == "grass"]
    taken += [g for g, c in read("land_use", "class") if area(g) and c not in WILD and c != "grass"]
    taken += [g for g, c in read("land", "class") if area(g) and c in ("grass", "wetland")]
    houses = [g for g, in read("buildings")]
    taken += [g.buffer(3, 4) for g, in read("water")]
    for g, kind, c in read("segments", "subtype", "class"):
        room = 7 if kind == "rail" else STREET.get(c, 6) if kind == "road" else 0
        if room:
            taken.append(g.buffer(room, 4))
    union = lambda shapes: shapely.union_all([shapely.make_valid(g) for g in shapes])
    opened = lambda g, r, least: [p for p in polys(g.buffer(-r, 4).buffer(r, 4)) if p.area > least]
    taken, cover, wild, leafy, lawns, houses = (union(g) for g in (taken, cover, wild, LEAFY, lawns, houses))
    # No strips narrower than 12 m, or 8 m. Beside rock the wood comes right up to the walls.
    woods = cover.difference(houses.buffer(HOUSE, 4)).union(wild.difference(houses.buffer(4, 4))).difference(lawns).union(leafy.difference(houses.buffer(4, 4))).difference(taken)
    return opened(woods, 6, 700), opened(cover.union(wild).difference(union(bare)).union(leafy), 4, 400)  # in the photographed places trees grow between the rocks


def main(raw, out):
    pts, kinds, rows, woods, shapes = [], [], [], [], []
    for r in pq.read_table(pathlib.Path(raw) / "land.parquet", columns=["class", "geometry", "source_tags"]).to_pylist():
        cls = r["class"]
        if cls not in ("tree", "tree_row", "forest", "wood"):
            continue
        g = proj_geom(shapely.from_wkb(r["geometry"])).intersection(CLIP)
        if g.is_empty:
            continue
        if cls == "tree" and g.geom_type == "Point":
            pts.append((g.x, g.y)); kinds.append(kind(dict(r["source_tags"] or [])))
        elif cls == "tree_row":
            rows += [(ln, kind(dict(r["source_tags"] or []))) for ln in lines(g)]
        elif cls in ("forest", "wood"):
            shapes += polys(g)
            for p in polys(g):
                rg = rings(p.simplify(1.5)) if p.area > 150 else None
                if rg:
                    woods.append({"r": rg})

    known = len(woods)
    unmapped, cover = seen_from_space(raw, out, shapes)
    woods += [{"r": rg} for p in unmapped if (rg := rings(p.simplify(2)))]
    print(f"{known} mapped woods, {len(woods) - known} more seen from space or round rocks, {sum(p.area for p in unmapped) / 1e4:.0f} ha")
    cover = [{"r": rg} for p in cover if (rg := rings(p.simplify(3)))]

    mapped = shapely.STRtree(shapely.points(pts))
    in_rows = 0
    for ln, k in rows:
        n = max(1, round(ln.length / ROW_STEP))
        for i in range(n + 1):
            p = ln.interpolate(i / n, normalized=True)
            if not len(mapped.query(p, predicate="dwithin", distance=ROW_STEP * 0.75)):
                pts.append((p.x, p.y)); kinds.append("broad" if k == "any" else k); in_rows += 1

    tree = shapely.STRtree(shapely.points(pts))
    a, b = tree.query(shapely.points(pts), predicate="dwithin", distance=APART)
    twice = set(np.maximum(a, b)[a != b].tolist())
    out_trees = {}
    for i, ((x, y), k) in enumerate(zip(pts, kinds)):
        if i not in twice:
            out_trees.setdefault(k, []).append((round(x * 10 / GRID) * GRID, round(y * 10 / GRID) * GRID))

    def order(p):  # tiles in rows, back and forth; inside a tile from west to east
        ty = p[1] // TILE
        tx = p[0] // TILE
        return (ty, tx if ty % 2 else -tx, p)
    trees = {k: [v for p in sorted(set(ps), key=order) for v in p] for k, ps in sorted(out_trees.items())}
    file = pathlib.Path(out) / "trees.json"
    if file.exists() and (young := json.loads(file.read_text())["trees"].get("young")):
        trees["young"] = young  # planted by court_lawns.py, last in the list
    write(file, {"trees": trees, "woods": woods, "cover": cover})
    print({k: len(v) // 2 for k, v in trees.items()}, f"{in_rows} from rows, {len(twice)} mapped twice, {len(woods)} woods")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
