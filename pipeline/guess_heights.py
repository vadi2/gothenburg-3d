"""A height for the houses nobody measured: that of the houses most like them which were (T44). set_heights.py calls guess().

Alike means the same class on the map, about as large, as wide and as angular, among about as many and as large neighbours. The guess is
the middle one of the 25 most alike. Nothing here depends on chance or on the order of the list, so it gives the same city every time.
Alone it tests itself: python3 -I pipeline/guess_heights.py public/data   every fifth part of the city guessed from the other four.
"""
import json, pathlib, sys
import numpy as np
import shapely
from scipy.spatial import cKDTree

LIKE, ENOUGH, AROUND, HOUSE = 25, 40, 120, 60  # houses; houses; metres; m2, what counts as a neighbour
SAME = {"garages": "garage", "warehouse": "industrial", "residential": "apartments", "house": "detached", "retail": "commercial", "allotment_house": "shed"}
OPEN = {"roof", "shelter", "carport", "stadium", "grandstand", "greenhouse", "church", "chapel", "cathedral"}  # roofs on posts, and towers: size says little


def features(buildings):
    houses = np.array([shapely.make_valid(shapely.Polygon(np.array(b["r"][0]).reshape(-1, 2) / 10)) for b in buildings])
    area, length = shapely.area(houses), shapely.length(houses)
    at = np.array([[(min(v) + max(v)) / 20 for v in (b["r"][0][::2], b["r"][0][1::2])] for b in buildings])
    big = np.where(area > HOUSE)[0]
    tree, built = cKDTree(at[big]), []
    for i, near in enumerate(tree.query_ball_point(at, AROUND)):
        near = [k for k in big[near] if k != i]
        built.append((len(near), area[near].sum() / (np.pi * AROUND ** 2), np.median(area[near]) if near else HOUSE))
    many, share, size = np.array(built).T
    width = 4 * area / np.maximum(length, 1)
    corners = np.array([len(b["r"][0]) // 2 for b in buildings])
    # The weights say how much a difference in each counts; tried out with check() below.
    like = np.c_[2 * np.log(np.maximum(area, 5)), 2.5 * np.log(np.maximum(width, 1.5)), 0.7 * np.log1p(many), 3 * share, 0.9 * np.log(size), np.minimum(corners, 30) / 30]
    return like, at, length


def alike(kinds, like, heights, known, wanted):
    """Heights (NaN where there are too few like it) for the indices `wanted`, from the indices `known`."""
    out = np.full(len(wanted), np.nan)
    for kind in sorted(set(kinds[wanted]) - OPEN):
        pool, ask = known[kinds[known] == kind], np.where(kinds[wanted] == kind)[0]
        if len(pool) < ENOUGH:
            pool = known[~np.isin(kinds[known], list(OPEN))]
        if len(pool) >= ENOUGH:
            out[ask] = np.median(heights[pool][cKDTree(like[pool]).query(like[wanted[ask]], LIKE)[1]], axis=1)
    return out


def prepare(buildings):
    kinds = np.array([SAME.get(b.get("c"), b.get("c") or "-") for b in buildings])
    return kinds, np.array([b["h"] for b in buildings], float), np.array([bool(b.get("e")) for b in buildings]), *features(buildings)


def guess(buildings):
    kinds, heights, measured, like, _, _ = prepare(buildings)
    left = np.array([i for i, b in enumerate(buildings) if b.get("g") and not b.get("e") and not b.get("mh")])
    found = alike(kinds, like, heights, np.where(measured)[0], left)
    for i, h in zip(left, found):
        if not np.isnan(h):
            buildings[i]["h"] = round(h)
    return int((~np.isnan(found)).sum())


def check(buildings):
    kinds, heights, measured, like, at, length = prepare(buildings)
    m = np.where(measured & np.array([bool(b.get("g")) for b in buildings]))[0]  # the map had nothing on them either
    part = ((at[:, 0] // 1000) * 7 + (at[:, 1] // 1000) * 3).astype(int) % 5  # squares of 1 km, so that no neighbour gives the answer away
    known, found = np.where(measured)[0], np.full(len(m), np.nan)
    for p in range(5):
        ask = part[m] == p
        found[ask] = alike(kinds, like, heights, known[part[known] != p], m[ask])
    ok = ~np.isnan(found)
    off = np.abs(found - heights[m]) / 10
    for kind in ["all", "-", "detached", "apartments", "garage", "shed", "commercial", "industrial", "school", "office"]:
        s = ok & ((kinds[m] == kind) | (kind == "all"))
        if s.any():
            print(f"{kind:12s}{s.sum():6d} houses, off by {np.average(off[s], weights=length[m][s]):.2f} m along the walls, {np.median(off[s]):.2f} m in the middle, "
                  f"over 3 m for {100 * np.average(off[s] > 3, weights=length[m][s]):.0f}%")


if __name__ == "__main__":
    check(json.loads((pathlib.Path(sys.argv[1]) / "buildings.json").read_text())["buildings"])
