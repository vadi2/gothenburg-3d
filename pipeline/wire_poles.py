"""Where the wooden poles stand that carry the electric wires between old wooden houses (T16).

Usage: python3 -I pipeline/wire_poles.py [RAW_DIR]    writes src/features/street-poles.json; needs numpy and pyshp

Source: Baskarta by Göteborgs Stad, CC0, points of the type "Ledningsstolpe". 3,500 of them lie on the map, but many of those hold the wires of railways,
are steel, or stand in the new districts' building sites, and the survey doesn't say which. So only PLACES, where photos show wooden ones, are taken.
street-poles.js puts up the poles, hangs the wires and gives those at a street a lamp.
"""
import json, pathlib, sys, zipfile

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out

# [x, z, x, z] in metres, and the photos that show them
PLACES = {
    "Slottsberget": [-2275, 290, -2140, 425],  # docs/reference/lindholmen-wooden-streets.md
}


def main(raw):
    import shapefile
    import extract_layout
    from measure_heights import SITE, Remote
    path = raw / "city" / "anlaggningar_p.shp"
    if not path.exists():
        path.parent.mkdir(parents=True, exist_ok=True)
        with zipfile.ZipFile(Remote(f"{SITE}/downloads/baskarta/baskarta_shp_v2.zip")) as z:
            for end in (".shp", ".shx", ".dbf"):
                path.with_suffix(end).write_bytes(z.read(path.stem + end))
    poles = {}
    with shapefile.Reader(str(path), encoding="utf-8") as survey:
        for place, (x0, z0, x1, z1) in PLACES.items():
            corners = [extract_layout.sweref(x, -z) for x in (x0, x1) for z in (z0, z1)]
            east, north = zip(*corners)
            found = []
            for item in survey.iterShapeRecords(bbox=[min(east), min(north), max(east), max(north)]):
                x, y = extract_layout.back(*item.shape.points[0][:2])
                if item.record["typ"] == "Ledningsstolpe" and x0 < x < x1 and z0 < -y < z1:
                    found.append([round(float(x), 1), round(float(-y), 1)])
            poles[place] = sorted(found)
            print(f"{place}: {len(found)} poles")
    out = pathlib.Path(__file__).resolve().parent.parent / "src/features/street-poles.json"
    out.write_text("{\n" + ",\n".join(f"{json.dumps(k, ensure_ascii=False)}: {json.dumps(v)}" for k, v in poles.items()) + "\n}\n", encoding="utf-8")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "data-raw"))
