"""Gardens in the closed courts of Krokslätt which the map leaves blank and the game therefore paves.

Usage: python3 -I pipeline/krokslatt_courts.py [DATA_DIR]   (default: public/data)
Run it after split_blocks.py; running it again changes nothing. The city's aerial photo of 2025 shows lawn and trees in all three. How wide the paving
along the walls is (WALL), is measured on it to about a metre.
"""
import json, pathlib, sys
import numpy as np
from shapely import Polygon, Point, unary_union
from shapely.geometry.polygon import orient

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import pack

COURTS = [(1181, 1437), (1318, 1830), (1420, 1800)]  # a place near the court's middle, x east and z south
WALL, LEAST = 2.5, 60  # m, m2


def outline(rings):
    ring = np.array(rings[0], float).reshape(-1, 2) / 10
    return Polygon(ring).buffer(0)


def main():
    data = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else 'public/data')
    path = data / 'landuse.json'
    houses = [outline(b['r']) for b in json.loads((data / 'buildings.json').read_text())['buildings']]
    layer = json.loads(path.read_text())
    have = {json.dumps(a['r']) for a in layer['landuse']}
    for x, z in COURTS:
        block = unary_union([h.buffer(0.3) for h in houses if h.distance(Point(x, -z)) < 90]).buffer(-0.3)
        parts = block.geoms if block.geom_type == 'MultiPolygon' else [block]
        for part in parts:
            for hole in part.interiors:
                lawn = Polygon(hole).buffer(-WALL).simplify(0.3)
                for piece in lawn.geoms if lawn.geom_type == 'MultiPolygon' else [lawn]:
                    if piece.area < LEAST or piece.distance(Point(x, -z)) > 60:
                        continue
                    ring = [round(v * 10) for p in orient(piece, -1).exterior.coords[:-1] for v in p]
                    print(x, z, round(piece.area), 'm2')
                    if json.dumps([ring]) not in have:
                        layer['landuse'].append({'r': [ring], 'c': 'garden'})
    pack.write_layer(path, layer)


main()
