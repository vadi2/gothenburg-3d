"""Moves houses of the old base map onto the roofs of the city's survey (Baskarta, CC0), from which the fences, walls and paths beside them come: buildings.json, and the point of each in roofs.json.

A house, or a row of them that touch, moves as one, straight and without turning, and only where the survey leaves no doubt: from LEAST to MOST metres off, and the same shape once it is there (ALIKE). What stands
right already stays, so a second run changes nothing. A house that would then stand in another one, or deeper than before, stays too.

Usage: python3 -I pipeline/on_the_survey.py data-raw/city-frolunda    (from the top folder; fetches the survey if it is missing)
Then move the points in src/buildings/districts/ that tell something about these houses as well: they must lie within 1 or 2 m of the middle of the outline. Last, pipeline/garden_paths.py, for paths that end at a door.
"""
import json, math, pathlib, sys

import numpy as np
import shapely
from shapely import affinity

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import measure_heights
from outlines import outlines
from pack import write_layer
from roof_colours import middle_m

DATA = HERE.parent / "public/data"
LEAST, MOST, ALIKE, GAIN = 0.7, 3, 0.85, 0.03  # m, m; how much of the house and the roof of the survey must be the same afterwards, and how much more than before (1: all)
STAY = [(-3490, 3909), (-3779, 3931), (-4153, 3769)]  # x, z in these houses: the roof of the survey is of another shape, and in the photo of 2025 they stand right as they are
TOUCH = 0.3  # m between two houses of one row


def alike(a, b):
    return a.intersection(b).area / a.union(b).area


def best_move(house, roof):
    """How far to move the house, in decimetres, so that it lies on the roof as well as it can, and how well it does then."""
    best, step = (alike(house, roof), 0, 0), 10
    while step:
        start = best
        for i in (-1, 0, 1):
            for j in (-1, 0, 1):
                x, y = start[1] + i * step, start[2] + j * step
                if (v := alike(affinity.translate(house, x / 10, y / 10), roof)) > best[0] + 1e-4:
                    best = v, x, y
        if best == start:
            step //= 2
    return best


def rows(shapes):
    """Lists of the houses that touch each other."""
    tree, left = shapely.STRtree(shapes), set(range(len(shapes)))
    while left:
        row, new = [], [left.pop()]
        while new:
            row.append(k := new.pop())
            near = [int(i) for i in tree.query(shapes[k], "dwithin", TOUCH) if i in left]
            left.difference_update(near)
            new += near
        yield sorted(row)


def main(raw):
    measure_heights.outlines(raw)
    part = outlines()
    mine = part["West of Grimmered"] | part["Grimmered"] & shapely.box(-5000, -4800, 0, -3650)  # T70's ground, y to the north
    x0, y0, x1, y1 = mine.bounds
    measure_heights.REACH = (x0 - 50, y0 - 50), (x1 + 50, y1 + 50)
    roofs = np.array([r.buffer(0) for r in measure_heights.roofs(raw)[0]])
    over = shapely.STRtree(roofs)
    city, tones = (json.loads((DATA / f"{name}.json").read_text()) for name in ("buildings", "roofs"))
    wide = mine.buffer(40)  # with their neighbours
    houses = [b for b in city["buildings"] if wide.contains(shapely.Point(np.array(b["r"][0][:2]) / 10))]
    shapes = np.array([measure_heights.outline(b) for b in houses])
    moves = {}
    for row in rows(shapes):
        whole = shapely.union_all(shapes[row]).buffer(0)
        if not mine.contains(whole) or any(whole.contains(shapely.Point(x, -z)) for x, z in STAY):
            continue
        under = [r for r in roofs[over.query(whole, "intersects")] if r.intersection(whole).area > 0.3 * min(r.area, whole.area)]
        if not under:
            continue
        roof = shapely.union_all(under)
        now, (then, dx, dy) = alike(whole, roof), best_move(whole, roof)
        if LEAST <= math.hypot(dx, dy) / 10 <= MOST and then >= ALIKE and then - now >= GAIN:
            moves.update({k: (dx, dy) for k in row})
    tree = shapely.STRtree(shapes)
    while True:  # until nobody stands deeper in a neighbour than before
        put = np.array([affinity.translate(s, moves[k][0] / 10, moves[k][1] / 10) if k in moves else s for k, s in enumerate(shapes)])
        back = {k for k in moves for i in tree.query(shapes[k].buffer(MOST * 2)) if i != k and put[k].intersection(put[i]).area > shapes[k].intersection(shapes[i]).area + 0.2}
        if not back:
            break
        for k in back:
            del moves[k]
    colours, new = {tuple(tone["p"]): tone for tone in tones["roofs"]}, []
    for k, (dx, dy) in moves.items():
        tone = colours.get(middle_m(houses[k]))
        houses[k]["r"] = [[v + (dy if i % 2 else dx) for i, v in enumerate(ring)] for ring in houses[k]["r"]]
        if tone:
            new.append((tone, list(middle_m(houses[k]))))
    for tone, p in new:
        tone["p"] = p
    write_layer(DATA / "buildings.json", city)
    write_layer(DATA / "roofs.json", tones)
    far = sorted(math.hypot(*m) / 10 for m in moves.values())
    print(len(moves), "of", len(houses), "houses moved", f"by {far[0]:.1f} to {far[-1]:.1f} m, half of them by more than {far[len(far) // 2]:.1f} m" if far else "")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1]))
