"""The court between Kapellgången's two long brick blocks and the lane east of them, 172,1360 in Landala (T59), in public/data/landuse.json.

Usage: python3 -I pipeline/kapellgangen_court.py [DATA_DIR]   (default: public/data)
Needs: pip install shapely. Run it after inner_yards.py; running it again changes nothing.
The planted beds along the houses and both lawns have low walls in the city's survey (plot-edges.json); the asphalt between them, the paved square and the
path beside the southern lawn are read off its aerial photo of 2025, to half a metre or so. What lies in the shade of the houses is a guess.
"""
import json, pathlib, sys

import shapely
from shapely.geometry import LineString, Polygon

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack
from build_city import dm

# All in world metres, x and z as in the game.
COURT = Polygon([(153.8, 1323.6), (158.5, 1322.2), (162.2, 1325), (170.8, 1322.6), (173.2, 1322.2), (174.7, 1326.5), (174.2, 1327.5), (167.7, 1334.4), (167.3, 1336), (170.6, 1346.1),
                 (171.9, 1347.8), (171.6, 1348.6), (175, 1358.9), (179.9, 1361.7), (182.3, 1362.6), (184.6, 1364.7), (191.2, 1384.4), (194, 1390), (184.5, 1399.8), (180.2, 1400.2), (165, 1356.1)])
BEDS = [Polygon(p) for p in ([(154.5, 1325.6), (155.5, 1325.3), (160.5, 1328.7), (161.7, 1332.5), (157.3, 1333.9)], [(159, 1339.4), (163.7, 1337.9), (167.9, 1350.4), (163.3, 1352)],
                             [(165.3, 1357.2), (169.8, 1355.7), (174.1, 1368.4), (169.4, 1370)], [(171.3, 1375.3), (175.9, 1373.8), (180.2, 1386.3), (175.5, 1387.8)],
                             [(177.5, 1393.2), (182, 1391.7), (184.2, 1398.2), (180.2, 1399.6)])]
SQUARE = shapely.union_all([Polygon([(170.6, 1342.5), (175.8, 1341.5), (177.5, 1346.8), (172.2, 1348)]), LineString([(176.9, 1346.5), (181.6, 1362.3)]).buffer(0.7, cap_style="flat")]).difference(COURT)
LEAST = 5  # m2


def corners(ring):
    return [(ring[i] / 10, -ring[i + 1] / 10) for i in range(0, len(ring), 2)]


def shape(rings):
    return Polygon(corners(rings[0]), [corners(h) for h in rings[1:]]).buffer(0)


def rings(ground):
    """One list of outlines for every piece that is large enough. On the grid of the file first: rounded afterwards, an outline can cross itself, and the game fills it wrongly."""
    ground = shapely.set_precision(ground, 0.1)
    return [[dm([(x, -z) for x, z in r.coords[:-1]]) for r in (g.exterior, *g.interiors)] for g in shapely.get_parts(ground) if g.geom_type == "Polygon" and g.area > LEAST]


def main(data):
    path, load = data / "landuse.json", lambda name: json.loads((data / f"{name}.json").read_text(encoding="utf-8"))
    layer, whole = load("landuse"), shapely.union_all([COURT, SQUARE])
    parked = shapely.union_all([g for g in (shape(a) for a in load("car-parks")["areas"]) if g.intersects(whole)])
    houses = shapely.union_all([g for g in (shape(b["r"]) for b in load("buildings")["buildings"]) if g.intersects(whole)])
    beds = shapely.union_all(BEDS).difference(houses)
    kinds = [(COURT.difference(shapely.union_all([beds, parked, houses])), {"c": "asphalt", "yard": 1}), (SQUARE, {"c": "court", "yard": 1}), (beds, {"c": "garden", "yard": 1})]
    ours = [{"r": r, **look, "new": 1} for ground, look in kinds for r in rings(ground)]

    items, at = [], None
    for item in layer["landuse"]:
        if item["c"] not in ("court", "garden", "asphalt") or "yard" not in item or not (ground := shape(item["r"])).intersects(whole.buffer(-0.2)):
            items.append(item)
            continue
        at = len(items) if at is None else at
        if "new" in item and ground.difference(whole.buffer(0.2)).area < 1:
            continue  # from the last run
        items += [{**item, "r": r} for r in rings(ground.difference(whole))] if ground.intersection(whole).area > 1 else [item]
    layer["landuse"] = items[:at] + ours + items[at:]
    pack.write_layer(path, layer)
    print(f"{len(ours)} areas, {sum(shape(o['r']).area for o in ours):.0f} m2")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"))
