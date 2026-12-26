"""The tanks of a place beyond the old edge, read off the city's survey: where each stands, how thick and how high it is, and the colour of its roof (T61).

Usage: python3 -I pipeline/far_tanks.py RAW_DIR PLACE     (needs what western_villas.py needs)
For a place of pipeline/far/ whose pipeline/works/<place>.json says "tanks": true: then western_villas.py leaves out every round roof, and this writes them to src/landmarks/tanks/<place>.js, for worksBeyond() of works-beyond.js: x east and z south of the middle, radius,
height of the wall above the lowest ground round it, m, colour. Never edit that file by hand. Sources: base map, height model and aerial photo of 2025 by Göteborgs Stad, CC0.
"""
import json, math, pathlib, sys

import numpy as np
import shapely

ROOT = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))  # -I leaves the script's folder out
LEAST, LOW = 1.2, 3  # m: a thinner one is a pipe or a mast, a lower one a lid


def circle(p):
    """The radius of an outline that is a circle, or None."""
    if p.geom_type != "Polygon" or len(p.exterior.coords) < 9:
        return None
    r = math.sqrt(shapely.Polygon(p.exterior).area / math.pi)
    off = np.hypot(*(np.array(p.exterior.coords) - [p.centroid.x, p.centroid.y]).T) - r
    return r if r > LEAST and np.abs(off).max() < 0.12 + 0.06 * r else None


def round_ones(shapes):
    """The tanks among the roofs: the outlines each is made of, its middle, its radius. Some are drawn as two halves."""
    out, left = [], []
    for k, p in enumerate(shapes):
        r = circle(p)
        if r:
            out.append(((k,), p.centroid, r))
        else:
            left.append(k)
    tree, used = shapely.STRtree([shapes[k] for k in left]), set()
    for i, k in enumerate(left):
        for j in tree.query(shapes[k].buffer(0.1)):
            if i < j and not {i, j} & used:
                both = shapely.union_all([shapes[k].buffer(0.1), shapes[left[j]].buffer(0.1)]).buffer(-0.1)
                if r := circle(both):
                    out.append(((k, left[j]), both.centroid, r))
                    used |= {i, j}
    return out


def main(raw, name):
    import measure_heights as heights
    import western_villas as villas
    place = json.loads((villas.PLACES / f"{name}.json").read_text())
    area = shapely.union_all([shapely.box(x0, -z1, x1, -z0) for x0, z0, x1, z1 in place["boxes"]])
    west, south, east, north = area.buffer(villas.AROUND).bounds
    heights.REACH = (west, south), (east, north)
    shapes, corners = heights.roofs(raw / "city")
    photo, ground, rows = villas.Photo(raw / "west", place.get("year", villas.YEAR)), villas.Ground(raw / "ground"), []
    found = sorted(round_ones(shapes), key=lambda t: -t[2])
    for n, (ks, c, r) in enumerate(found):
        if not area.contains(c) or any(math.dist((c.x, c.y), (q.x, q.y)) < s for _, q, s in found[:n]):  # what stands on another one's roof is no tank
            continue
        points = np.vstack([corners[k][:, :3] for k in ks])
        x, y = heights.TO_CITY.transform(heights.ORIGIN[0] + points[:, 0] / heights.M_LON, heights.ORIGIN[1] + points[:, 1] / heights.M_LAT)
        h = float(np.median(points[:, 2])) - float(ground.at(x, y).min())
        if h < LOW:
            continue
        px, seen, _ = villas.as_seen(c.buffer(r), h, photo)
        rows.append((round(c.x, 1), round(-c.y, 1), round(r, 1), round(h, 1), villas.colour(px, seen) or "#e8eae6"))
    rows.sort()
    path = ROOT.parent / "src" / "landmarks" / "tanks" / f"{name}.js"
    path.parent.mkdir(exist_ok=True)
    path.write_text("// The tanks there, off the city's survey and its aerial photo of 2025 (CC0) by pipeline/far_tanks.py: run it again, never edit this by hand (T61).\n/** x east and z south of the middle, radius, height of the wall, m, colour. */\nexport const TANKS = [\n"
                    + "".join(f"  [{x:.10g}, {z:.10g}, {r:.10g}, {h:.10g}, '{k}'],\n" for x, z, r, h, k in rows) + "];\n")
    print(f"{path.name}: {len(rows)} tanks")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1]), sys.argv[2])
