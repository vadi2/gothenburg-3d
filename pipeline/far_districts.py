"""The districts beyond the outlines of src/ui/map/districts.js, for the name under the speed: python3 pipeline/far_districts.py
Writes src/ui/map/far-districts.js from Overture's divisions/division_area (OpenStreetMap, ODbL). Needs pyarrow and shapely, about a minute."""
import json, math, pathlib, re
import pyarrow.compute as pc, pyarrow.dataset as ds, pyarrow.fs as pafs, shapely
from extract_overture import RELEASE

ROOT = pathlib.Path(__file__).resolve().parent.parent
LON, LAT = 11.9668, 57.7072  # as in build_city.py
M_LAT = 111_320.0
M_LON = M_LAT * math.cos(math.radians(LAT))
LAND = shapely.box(-7600, -7400, 7600, 7400)    # a little more than the land there is
NAMED = shapely.box(-4000, -2600, 3800, 4200)   # districts.js has all of it
SMOOTH = 20                                     # m: nobody sees the line itself
KINDS = {'neighborhood': 1, 'macrohood': 1, 'county': 2}  # the municipalities last: Mölndal and Partille where no district is known
NAMES = {'Olivedal': 'Linnéstaden', 'Göteborgs Stad': None}

box = [LON + LAND.bounds[0] / M_LON, LAT - LAND.bounds[3] / M_LAT, LON + LAND.bounds[2] / M_LON, LAT - LAND.bounds[1] / M_LAT]
at = lambda k: pc.field('bbox', k)
areas = ds.dataset(f'overturemaps-us-west-2/release/{RELEASE}/theme=divisions/type=division_area', format='parquet',
                   filesystem=pafs.S3FileSystem(anonymous=True, region='us-west-2'))
rows = areas.to_table(columns=['names', 'subtype', 'geometry'], filter=(at('xmin') < box[2]) & (at('xmax') > box[0]) & (at('ymin') < box[3])
                      & (at('ymax') > box[1]) & pc.field('subtype').isin(list(KINDS)) & (pc.field('country') == 'SE')).to_pylist()
out = []
for row in rows:
    name = re.sub(r's? kommun$', '', row['names']['primary'])
    name = NAMES.get(name, name)
    if not name:
        continue
    shape = shapely.transform(shapely.from_wkb(row['geometry']), lambda p: (p - (LON, LAT)) * (M_LON, -M_LAT))
    shape = shape.buffer(0).intersection(LAND).simplify(SMOOTH)
    for part in getattr(shape, 'geoms', [shape]):
        if part.geom_type == 'Polygon' and part.area > 5000 and not NAMED.contains(part):
            ring = [round(v) for p in part.exterior.coords[:-1] for v in p]
            out.append((KINDS[row['subtype']], part.area, name, ring))
out.sort(key=lambda o: o[:3])
lines = ''.join(f"  [{json.dumps(name, ensure_ascii=False)}, {json.dumps(ring, separators=(',', ':'))}],\n" for *_, name, ring in out).replace('"', "'")
(ROOT / 'src/ui/map/far-districts.js').write_text(
    '// Written by pipeline/far_districts.py. As districts.js, for the land round it: [name, [x, z, ...]] in world metres, smallest first, the municipalities last.\n'
    f'// From Overture Maps {RELEASE} divisions/division_area (OpenStreetMap, ODbL).\nexport const FAR_OUTLINES = [\n{lines}];\n')
print(len(out), 'outlines')
