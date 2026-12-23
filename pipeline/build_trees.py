"""Real trees: every tree mapped in OpenStreetMap, and the outlines of woods (T02).

Usage: python3 -I pipeline/extract_overture.py data-raw land
       python3 -I pipeline/build_trees.py data-raw public/data

Writes trees.json and its packed twin trees.bin:
  trees: {kind: [x, y, x, y, ...]}  decimetres like every layer. kind: "broad" | "birch" | "needle" | "any" (not mapped)
  woods: [{r: rings}]               forest and wood, which are only partly mapped tree by tree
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
TILE = 640        # dm; trees are stored tile by tile, so that the steps between them stay small


def kind(tags):
    name = " ".join(tags.get(k, "") for k in ("genus", "species", "taxon", "species:sv", "genus:sv")).lower()
    if "betula" in name or "björk" in name:
        return "birch"
    if tags.get("leaf_type") == "needleleaved":
        return "needle"
    return "broad" if tags.get("leaf_type") == "broadleaved" or name.strip() else "any"


def main(raw, out):
    pts, kinds, rows, woods = [], [], [], []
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
            for p in polys(g):
                rg = rings(p.simplify(1.5)) if p.area > 150 else None
                if rg:
                    woods.append({"r": rg})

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
    write(pathlib.Path(out) / "trees.json", {"trees": trees, "woods": woods})
    print({k: len(v) // 2 for k, v in trees.items()}, f"{in_rows} from rows, {len(twice)} mapped twice, {len(woods)} woods")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
