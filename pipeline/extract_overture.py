"""Extract Overture Maps features for the Gothenburg play area to GeoParquet-ish files.

Uses only pyarrow (anonymous S3) so it works without DuckDB extensions.
Usage: python3 -I pipeline/extract_overture.py OUT_DIR
"""
import sys, time, pathlib
import pyarrow.dataset as ds
import pyarrow.fs as pafs
import pyarrow.parquet as pq

RELEASE = "2026-12-16.0"
# Central Gothenburg: Centrum, Haga, Linné, Majorna, Gamlestaden edge, south Hisingen/Lindholmen.
BBOX = dict(xmin=11.90, ymin=57.67, xmax=12.03, ymax=57.73)

THEMES = {
    "buildings": "buildings/type=building",
    "building_parts": "buildings/type=building_part",
    "segments": "transportation/type=segment",
    "connectors": "transportation/type=connector",
    "water": "base/type=water",
    "land": "base/type=land",
    "land_use": "base/type=land_use",
    "land_cover": "base/type=land_cover",
    "infrastructure": "base/type=infrastructure",
    "places": "places/type=place",
}

def main(out):
    out = pathlib.Path(out); out.mkdir(parents=True, exist_ok=True)
    s3 = pafs.S3FileSystem(anonymous=True, region="us-west-2")
    b = ds.field("bbox")
    flt = ((ds.field("bbox", "xmax") >= BBOX["xmin"]) & (ds.field("bbox", "xmin") <= BBOX["xmax"]) &
           (ds.field("bbox", "ymax") >= BBOX["ymin"]) & (ds.field("bbox", "ymin") <= BBOX["ymax"]))
    only = set(sys.argv[2:])
    for name, path in THEMES.items():
        if only and name not in only:
            continue
        t0 = time.time()
        d = ds.dataset(f"overturemaps-us-west-2/release/{RELEASE}/theme={path}", filesystem=s3, format="parquet")
        tbl = d.to_table(filter=flt)
        pq.write_table(tbl, out / f"{name}.parquet", compression="zstd")
        print(f"{name}: {tbl.num_rows} rows in {time.time()-t0:.0f}s", flush=True)

if __name__ == "__main__":
    main(sys.argv[1])
