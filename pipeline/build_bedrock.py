"""Where bedrock lies at the surface, or under less than half a metre of soil: the Geological Survey of Sweden's soil map (T28).

Usage: python3 -I pipeline/build_bedrock.py data-raw public/data     (needs shapely; fetches the map if data-raw/ does not have it)

Source: SGU, Jordarter 1:25 000-1:100 000, base layer ("grundlager"), CC0. Class 890 is "Urberg", bedrock.
Writes bedrock.json: {bedrock: [{r: rings}]}, decimetres like every layer. src/yards/rocks.js lets rock come through the lawns there.
"""
import json, pathlib, sys, urllib.request
import shapely

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
from build_city import BBOX, CLIP, polys, proj_geom, rings, write

URL = "https://api.sgu.se/oppnadata/jordarter25k-100k/ogc/features/v1/collections/grundlager/items?f=json&limit=5000&bbox={},{},{},{}"
ROCK = 890
COARSE = 4.0  # m; the map itself is no more exact than some 10 m
SMALL = 300   # m2


def main(raw, out):
    kept = pathlib.Path(raw) / "sgu_soil.json"
    if not kept.exists():
        kept.parent.mkdir(parents=True, exist_ok=True)
        with urllib.request.urlopen(URL.format(*BBOX), timeout=120) as r:
            kept.write_bytes(r.read())
    soil = json.loads(kept.read_text())
    if soil["numberReturned"] != soil["numberMatched"]:
        sys.exit("the answer is not complete: ask for it in pages")
    found = [proj_geom(shapely.from_geojson(json.dumps(f["geometry"]))).buffer(0) for f in soil["features"] if f["properties"]["jg2"] == ROCK]
    whole = shapely.union_all(found).simplify(COARSE).intersection(CLIP)
    parts = [p for p in polys(whole) if p.area > SMALL]
    write(pathlib.Path(out) / "bedrock.json", {"bedrock": [{"r": rings(p)} for p in parts]})
    print(f"{len(parts)} areas, {sum(p.area for p in parts) / 1e4:.0f} ha of {CLIP.area / 1e4:.0f}")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
