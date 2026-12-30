"""The planted beds in the court of the new block at (-402,-1955), between its paths: read off the city's aerial photo of 2025, corners within about a metre.

Usage: python3 -I pipeline/kvillebacken_court_beds.py [DATA_DIR]   (default: public/data)
Run it after build_city.py; running it again changes nothing.
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import pack

BEDS = [  # decimetres, x east, y north
    [-4147,19840,-4040,19771,-4084,19669,-4200,19707],
    [-4040,19757,-3969,19723,-4020,19593,-4097,19627],
    [-3927,19717,-3707,19611,-3833,19567,-3943,19640],
    [-3956,19557,-3893,19531,-3929,19460,-3996,19507],
    [-3867,19531,-3727,19567,-3860,19464],
]

if __name__ == "__main__":
    path = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data") / "landuse.json"
    layer = json.loads(path.read_text(encoding="utf-8"))
    layer["landuse"] = [o for o in layer["landuse"] if o["r"] not in [[bed] for bed in BEDS]] + [{"r": [bed], "c": "garden"} for bed in BEDS]
    pack.write_layer(path, layer)
