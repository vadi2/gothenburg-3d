"""Meeting places of the on-demand minibus (Flexlinjen) are no bus stops: a small sign, no shelter and nobody waiting (T45).

Usage: $VENV/python3 -I pipeline/flex_stops.py RAW_DIR public/data        takes them out of furniture.json in place
RAW_DIR holds infrastructure.parquet of extract_overture.py. build_city.py leaves them out itself, with is_one().
"""
import json, math, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))

def is_one(row):
    """row: one of the map's bus stops."""
    return "flexlinje" in ((row.get("names") or {}).get("primary") or "").lower()


if __name__ == "__main__":
    import pyarrow.parquet as pq
    from shapely import wkb
    import pack
    from build_city import proj_geom
    raw, path = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]) / "furniture.json"
    rows = [r for r in pq.read_table(raw / "infrastructure.parquet", columns=["geometry", "names", "class"]).to_pylist() if r["class"] == "bus_stop"]
    places = [([v * 10 for v in proj_geom(wkb.loads(r["geometry"])).coords[0]], is_one(r)) for r in rows]
    layer = json.loads(path.read_text(encoding="utf-8"))
    flat = layer["points"]["bus_stop"]
    stops = list(zip(flat[::2], flat[1::2]))
    # street_middles.py has moved the stops a little with their streets: each is the nearest one of the map
    left = [p for p in stops if not min(places, key=lambda q: math.dist(p, q[0]))[1]]
    layer["points"]["bus_stop"] = [v for p in left for v in p]
    print(len(stops) - len(left), "meeting places taken out,", len(left), "stops left")
    pack.write_layer(path, layer)
