"""Real trees: every tree mapped in OpenStreetMap, and the outlines of woods (T02).

Usage: python3 -I pipeline/extract_overture.py data-raw land land_cover land_use buildings segments infrastructure water
       python3 -I pipeline/build_trees.py data-raw public/data

Writes trees.json and its packed twin trees.bin:
  trees: {kind: [x, y, x, y, ...]}  decimetres like every layer. kind: "broad" | "birch" | "needle" | "any" (not mapped)
  woods: [{r: rings}]               forest and wood, which are only partly mapped tree by tree. After the mapped ones come
                                    those that only satellites have seen (ESA WorldCover 2021, 10 m), see seen_from_space()
  cover: [{r: rings}]               where satellites see mostly trees, woods or not: yards, parks and cemeteries are leafy there
Mapped tree rows become single trees where nobody has drawn those one by one.
"""
import json, pathlib, sys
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
STREET = {"motorway": 13, "trunk": 11, "primary": 9, "secondary": 8, "tertiary": 7, "path": 0, "footway": 0, "steps": 0, "track": 0, "bridleway": 0, "cycleway": 0}  # m kept free from the middle; others 6
TILE = 640        # dm; trees are stored tile by tile, so that the steps between them stay small


def kind(tags):
    name = " ".join(tags.get(k, "") for k in ("genus", "species", "taxon", "species:sv", "genus:sv")).lower()
    if "betula" in name or "björk" in name:
        return "birch"
    if tags.get("leaf_type") == "needleleaved":
        return "needle"
    return "broad" if tags.get("leaf_type") == "broadleaved" or name.strip() else "any"


def seen_from_space(raw, mapped):
    """Two lists of shapes from the tree cover seen from space: woods, where the map says neither wood nor anything else
    that would keep the ground open; and all of the cover, less what is certainly bare, for the trees in yards and parks."""
    def read(name, *columns):
        for r in pq.read_table(pathlib.Path(raw) / f"{name}.parquet", columns=["geometry", *columns]).to_pylist():
            g = proj_geom(shapely.from_wkb(r["geometry"])).intersection(CLIP)
            if not g.is_empty:
                yield g, *(r[c] for c in columns)
    area = lambda g: g.geom_type.endswith("Polygon")
    cover = [g for g, kind, map_ in read("land_cover", "subtype", "cartography") if kind == "forest" and map_["max_zoom"] >= 15]
    bare = [g for g, c in read("land", "class") if area(g) and c in ("bare_rock", "beach", "sand")]
    bare += [g for g, c in read("infrastructure", "class") if area(g) and c in ("parking", "bridge", "platform", "pier", "quay")]
    taken = mapped + bare
    taken += [g for g, c in read("land_use", "class") if area(g) and c not in WILD]
    taken += [g for g, c in read("land", "class") if area(g) and c in ("grass", "wetland")]
    taken += [g.buffer(HOUSE, 4) for g, in read("buildings")]
    taken += [g.buffer(3, 4) for g, in read("water")]
    for g, kind, c in read("segments", "subtype", "class"):
        room = 7 if kind == "rail" else STREET.get(c, 6) if kind == "road" else 0
        if room:
            taken.append(g.buffer(room, 4))
    cover = shapely.union_all(cover)
    less = lambda shapes: cover.difference(shapely.union_all([shapely.make_valid(g) for g in shapes]))
    opened = lambda g, r, least: [p for p in polys(g.buffer(-r, 4).buffer(r, 4)) if p.area > least]
    return opened(less(taken), 6, 1200), opened(less(bare), 4, 400)  # no strips narrower than 12 or 8 m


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
    unmapped, cover = seen_from_space(raw, shapes)
    woods += [{"r": rg} for p in unmapped if (rg := rings(p.simplify(2)))]
    print(f"{known} mapped woods, {len(woods) - known} more seen from space, {sum(p.area for p in unmapped) / 1e4:.0f} ha")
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
    write(pathlib.Path(out) / "trees.json", {"trees": trees, "woods": woods, "cover": cover})
    print({k: len(v) // 2 for k, v in trees.items()}, f"{in_rows} from rows, {len(twice)} mapped twice, {len(woods)} woods")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
