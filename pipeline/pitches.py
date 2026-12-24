"""Sports pitches: what is played there, what they are made of, and which way they lie -> public/data/pitches.json (T16).

Usage: python3 -I pipeline/extract_overture.py data-raw land_use
       python3 -I pipeline/pitches.py data-raw public/data
Needs pyarrow and shapely. The landuse layer has the same outlines, but only says "pitch".

Each is [x, y, half length, half width (dm, x east and y north), angle of the long side (degrees from east to north), sport, surface],
and for one that is not a rectangle its outline as an eighth item.
"""
import json, math, pathlib, sys
import pyarrow.parquet as pq
from shapely import wkb

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from build_city import CLIP, dm, polys, proj_geom

# What the map calls it -> what src/features/pitches.js draws. The first word of a list counts.
SPORTS = {"soccer": "football", "football": "football", "basketball": "basketball", "tennis": "tennis", "beachvolleyball": "beach", "field_hockey": "hockey",
          "multi": "multi", "floorball": "multi", "boules": "boules", "skateboard": "skate", "athletics": "athletics", "padel": "padel"}
SURFACES = {"artificial_turf": "turf", "grass": "grass", "asphalt": "asphalt", "concrete": "concrete", "paved": "asphalt", "sand": "sand",
            "gravel": "gravel", "fine_gravel": "gravel", "pebblestone": "gravel", "clay": "clay", "tartan": "tartan", "rubber": "tartan"}


def main(raw, out):
    found, unknown = [], {}
    for r in pq.read_table(pathlib.Path(raw) / "land_use.parquet").to_pylist():
        if r["class"] != "pitch":
            continue
        tags = dict(r["source_tags"] or [])
        sport, surface = SPORTS.get((tags.get("sport") or "").split(";")[0], ""), SURFACES.get(tags.get("surface"), "")
        for word, known in ((tags.get("sport"), sport), (tags.get("surface"), surface)):
            if word and not known:
                unknown[word] = unknown.get(word, 0) + 1
        for p in polys(proj_geom(wkb.loads(r["geometry"])).intersection(CLIP)):
            box = p.minimum_rotated_rectangle
            if p.area < 20 or not (sport or surface):
                continue
            c = list(box.exterior.coords)
            a, b = max(((c[0], c[1]), (c[1], c[2])), key=lambda s: math.dist(*s))
            long, short = math.dist(a, b), box.area / math.dist(a, b)
            angle = math.degrees(math.atan2(b[1] - a[1], b[0] - a[0])) % 180
            item = [round(box.centroid.x * 10), round(box.centroid.y * 10), round(long * 5), round(short * 5), round(angle, 2), sport, surface]
            if p.area < 0.93 * box.area:
                item.append(dm(p.exterior.coords[:-1]))
            found.append(item)
    found.sort(key=lambda i: (i[5], -i[2]))
    lines = ",\n".join(json.dumps(i, separators=(",", ":")) for i in found)
    (pathlib.Path(out) / "pitches.json").write_text(f'{{"pitches":[\n{lines}\n]}}\n')
    print(len(found), "pitches; words not used:", unknown)


if __name__ == "__main__":
    main(*sys.argv[1:3])
