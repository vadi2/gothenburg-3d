"""Fetch what the layout of streets is read from (T45): OpenStreetMap's own tags and the kerbs that the city has measured.

Usage: python3 -I pipeline/extract_layout.py data-raw     needs: pip install osmium pyshp numpy. 750 MB, a few minutes.

Writes data-raw/osm_ways.json    [{"t": tags, "g": line}] of every street and path. Overture drops most tags: segregated, lanes, sidewalk, parking.
       data-raw/kerbs.json       [[code, with a kerbstone (1) or without (0), line]] from Göteborgs Stad's base map
Lines are [x, y, x, y...] in metres of the game, x east and y north. The city's lines are drawn from aerial photos and lie within 0.3 m of the
kerbs in its photo of 2025. Codes: 3066 edge of a carriageway, 3067 traffic island, 3068 car park and yard, 3071 footpath, 3072 cycle path.
"""
import json, math, pathlib, sys, urllib.request, zipfile

OSM = "https://download.bbbike.org/osm/bbbike/Goeteborg/Goeteborg.osm.pbf"                    # © OpenStreetMap contributors, ODbL
CITY = "https://opengeodata.goteborg.se/downloads/baskarta/baskarta_shp_v2.zip"               # Göteborgs Stad, CC0
ORIGIN, BBOX = (11.9668, 57.7072), (11.90, 57.67, 12.03, 57.73)  # as in build_city.py
LAT = 111_320.0
LON = LAT * math.cos(math.radians(ORIGIN[1]))


def sweref(x, y):
    """Metres in the game to SWEREF 99 12 00 (EPSG:3007), east and north. Gauss-Krüger as Lantmäteriet publishes it."""
    import numpy as np
    lon, lat = np.radians(ORIGIN[0] - 12 + x / LON), np.radians(ORIGIN[1] + y / LAT)
    f = 1 / 298.257222101
    n, e2 = f / (2 - f), f * (2 - f)
    r = 6378137 / (1 + n) * (1 + n**2 / 4 + n**4 / 64)
    s = np.sin(lat)
    lat = lat - s * np.cos(lat) * (e2 + (5 * e2**2 - e2**3) / 6 * s**2 + (104 * e2**3 - 45 * e2**4) / 120 * s**4)
    xi, eta = np.arctan2(np.tan(lat), np.cos(lon)), np.arctanh(np.cos(lat) * np.sin(lon))
    east, north = eta, xi
    for k, b in enumerate((n / 2 - 2 * n**2 / 3 + 5 * n**3 / 16, 13 * n**2 / 48 - 3 * n**3 / 5, 61 * n**3 / 240), 1):
        north = north + b * np.sin(2 * k * xi) * np.cosh(2 * k * eta)
        east = east + b * np.cos(2 * k * xi) * np.sinh(2 * k * eta)
    return 150000 + r * east, r * north


def back(east, north):
    """The other way round, by going closer five times: good to a millimetre."""
    e0, n0 = sweref(0.0, 0.0)
    x, y = east - e0, north - n0
    for _ in range(5):
        e, n = sweref(x, y)
        x, y = x + east - e, y + north - n
    return x, y


def fetch(url, path):
    if not path.exists():
        part = path.with_suffix(".part")
        with urllib.request.urlopen(url, timeout=120) as got, part.open("wb") as out:
            while block := got.read(1 << 20):
                out.write(block)
        part.rename(path)
    return path


def ways(pbf):
    import osmium
    found, (w0, s0, e0, n0) = [], BBOX

    class Ways(osmium.SimpleHandler):
        def way(self, w):
            if "highway" not in w.tags:
                return
            at = [(n.lon, n.lat) for n in w.nodes if n.location.valid()]
            if len(at) > 1 and any(w0 <= x <= e0 and s0 <= y <= n0 for x, y in at):
                found.append({"t": dict(w.tags), "g": [round(v, 2) for x, y in at for v in ((x - ORIGIN[0]) * LON, (y - ORIGIN[1]) * LAT)]})

    Ways().apply_file(str(pbf), locations=True)
    return found


def kerbs(archive):
    import numpy as np, shapefile
    folder = archive.with_suffix("")
    with zipfile.ZipFile(archive) as z:
        for part in ("shp", "shx", "dbf"):
            z.extract(f"kommunikation.{part}", folder)
    x0, y0 = (BBOX[0] - ORIGIN[0]) * LON, (BBOX[1] - ORIGIN[1]) * LAT
    x1, y1 = (BBOX[2] - ORIGIN[0]) * LON, (BBOX[3] - ORIGIN[1]) * LAT
    e0, n0 = sweref(0.0, 0.0)
    lines, codes, sizes = [], [], []
    for sr in shapefile.Reader(str(folder / "kommunikation"), encoding="utf-8").iterShapeRecords(bbox=[e0 + x0 - 50, n0 + y0 - 50, e0 + x1 + 50, n0 + y1 + 50]):
        if not sr.record["typ"].startswith("Vägkant"):
            continue
        cuts = [*sr.shape.parts, len(sr.shape.points)]
        for a, b in zip(cuts, cuts[1:]):
            if b - a > 1:
                lines += sr.shape.points[a:b]
                sizes.append(b - a)
                codes.append((int(sr.record["obkod"][:4] or 0), int("med" in sr.record["typ"])))
    if not lines:  # outside the city: beyond its limit there is no survey
        return []
    x, y = back(*np.array([p[:2] for p in lines]).T)
    flat, at, out = np.round(np.stack([x, y], 1), 2), 0, []
    for (code, stone), n in zip(codes, sizes):
        out.append([code, stone, flat[at:at + n].ravel().tolist()])
        at += n
    return out


def main(raw):
    raw.mkdir(parents=True, exist_ok=True)
    for name, made in (("osm_ways", lambda: ways(fetch(OSM, raw / "goteborg.osm.pbf"))), ("kerbs", lambda: kerbs(fetch(CITY, raw / "baskarta.zip")))):
        rows = made()
        (raw / f"{name}.json").write_text(json.dumps(rows, separators=(",", ":"), ensure_ascii=False))
        print(f"{name}: {len(rows)}")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1]))
