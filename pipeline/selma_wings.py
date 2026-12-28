"""The brick houses round the courts at Selma Lagerlöfs torg and the long house between them, cut into their wings (T65): Overture Maps has one outline for each, but on the city's photo of 2025 every wing has a ridge or a planted roof of its own.

Usage: python3 -I pipeline/selma_wings.py   (changes pipeline/far-houses-areas.json, a house a line; twice changes nothing; again after far_houses.py with the area "backatop")
Then: python3 -I pipeline/far_houses.py data-raw public/data lists

The pieces share their corners with the outline; the few new corners lie where the inner wall of one wing, drawn on, meets the outer wall of the next.
"""
import json, pathlib, sys

import shapely

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import far_layers

# By the corner their outlines begin at, x and z in m: the wings, by number of the corner (from 0) or a new one
WINGS = {
    (884.2, -4879.1): [
        [0, 1, 2, 3, (887.5, -4848.9), 26, 27, 28, 29],  # by the street
        [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 24, 25, (887.5, -4848.9)],  # by the car park
        [24, 12, 13, 22, 23], [13, 14, 15, 20, 21, 22], [15, 16, 17, 18, 19, 20]],  # the broad one: two ridges, and what lies between them
    (959.5, -4848.6): [[0, 1, 2, 3, 19, 20, 21, 22, 23, 24, 25], [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19]],
    (930.8, -4764.6): [[0, 1, 2, 3, 4, 5, 6, 16, 17, 18, 19], [15, 16, 6, 7, (973, -4778.2), 14], [7, 8, 9, 10, 11, 12, 13, (973, -4778.2)]],
    (972.8, -4840.9): [[0, (971.3, -4834.3), 3, 4, 5], [0, 1, 2, (971.3, -4834.3)]],  # the long house, and the low end in the west
    (969.5, -4756.7): [[7, 0, 1, 2, (948.6, -4727)], [6, (948.6, -4727), 2, 3, (922.9, -4746.6)], [(922.9, -4746.6), 3, 4, 5]],
}


def main(cuts=WINGS):
    houses, out, cut = json.loads(far_layers.AREAS.read_text(encoding="utf-8"))["buildings"], [], 0
    for b in houses:
        ring = b["r"][0]
        wings = cuts.get((ring[0] / 10, -ring[1] / 10)) if len(b["r"]) == 1 else None
        corner = lambda c: ring[2 * c:2 * c + 2] if isinstance(c, int) else [round(c[0] * 10), round(-c[1] * 10)]
        if not wings or len(ring) / 2 <= max(c for w in wings for c in w if isinstance(c, int)):  # another house, or a wing already
            out.append(b)
            continue
        pieces = [[v for c in w for v in corner(c)] for w in wings]
        shapes, whole = [shapely.Polygon(list(zip(p[::2], p[1::2]))) for p in pieces], shapely.Polygon(list(zip(ring[::2], ring[1::2])))
        if not all(s.is_valid for s in shapes) or shapely.union_all(shapes).symmetric_difference(whole).area > 300 or sum(s.area for s in shapes) > whole.area + 300:  # dm2: 3 m2
            sys.exit(f"the wings of the house at {ring[0] / 10}, {-ring[1] / 10} do not fill its outline")
        out += [{**{k: v for k, v in b.items() if k != "ro"}, "r": [p]} for p in pieces]
        cut += 1
    far_layers.write_areas(out)
    print(f"{cut} houses cut")


if __name__ == "__main__":
    main()
