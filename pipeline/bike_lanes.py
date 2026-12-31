"""Bike lanes painted on streets (T49).

Usage: python3 -I pipeline/bike_lanes.py WAYS.json [src/core/bike-lanes.json]
WAYS.json is the answer of an Overpass server (OpenStreetMap, ODbL) to
  [out:json][timeout:120][bbox:57.669,11.899,57.731,12.031];way["highway"][~"^cycleway(:left|:right|:both)?$"~"lane"];out tags geom;

Overture leaves out what lies on a street itself. Writes a list of streets: "p" the line (dm, x east, y north) and, for its right side "r"
and its left side "l", what is there: [1 a lane of its own | 2 only bikes painted in the lane of the cars, 1 forward | -1 against the line].
"""
import json, math, pathlib, sys

LON, LAT = 11.9668, 57.7072
M_LAT = 111320.0
M_LON = M_LAT * math.cos(math.radians(LAT))
KIND = {"lane": 1, "shared_lane": 2}
# Lanes that OpenStreetMap draws as paths of their own: the lines of the streets, as in seen_streets.py
MORE = [
    {"p": [6608, -11601, 6690, -11544, 6817, -11446, 6975, -11324, 7103, -11227], "r": [1, 1]},
    {"p": [7103, -11227, 7171, -11202, 7258, -11146], "r": [1, 1]},
]  # Viktor Rydbergsgatan west of Götaplatsen


def side(tags, which):
    """[kind, direction] of what is painted on the right or left side, or None."""
    oneway = tags.get("oneway") == "yes"
    kind = KIND.get(tags.get(f"cycleway:{which}") or tags.get("cycleway:both"))
    if not kind and (which == "right" or not oneway):
        kind = KIND.get(tags.get("cycleway"))
    if not kind:
        return None
    turned = tags.get(f"cycleway:{which}:oneway")
    if turned in ("-1", "yes"):
        return [kind, -1 if turned == "-1" else 1]
    return [kind, -1 if which == "left" and not oneway else 1]


def lanes(ways):
    out = []
    for w in sorted(ways, key=lambda w: w["id"]):
        tags = w.get("tags", {})
        if w["type"] != "way" or not tags.get("highway") or tags["highway"] in ("cycleway", "footway", "path"):
            continue
        sides = {k: s for k, s in (("r", side(tags, "right")), ("l", side(tags, "left"))) if s}
        if sides:
            line = [c for g in w["geometry"] if g for c in (round((g["lon"] - LON) * M_LON * 10), round((g["lat"] - LAT) * M_LAT * 10))]
            out.append({"p": line, **sides})
    return out


if __name__ == "__main__":
    found = lanes(json.loads(pathlib.Path(sys.argv[1]).read_text(encoding="utf-8"))["elements"]) + MORE
    file = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else "src/core/bike-lanes.json")
    file.write_text("[\n" + ",\n".join(json.dumps(l, separators=(",", ":")) for l in found) + "\n]\n", encoding="utf-8")
    print(len(found), "streets")
