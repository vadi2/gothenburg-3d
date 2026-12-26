"""Puts public/data/far-houses.json, far-hedges.json and far-paving.json together, from one file for each place. None is in git: two places that met in them stopped each other's pull requests.

Usage: python3 -I pipeline/far_layers.py [DATA_DIR]   (default: public/data; the standard library is enough. `npm run build` and `npm run dev` do it as well, through pack.py)

Houses: pipeline/far-houses-areas.json, what far_houses.py reads in its AREAS; then the files of LISTS; then pipeline/far/<place>-houses.json, of western_villas.py.
Hedges: pipeline/far-hedges/<place>.json, of far_hedges.py; west.json has those from Hagen to Önnered.
Paving: pipeline/far-paving/<place>.json, of far_drives.py.
"""
import json, pathlib, sys

HERE = pathlib.Path(__file__).resolve().parent
LISTS = [  # houses in none of the AREAS, as in the lists of krokslatt_sheds.py: beyond the edges of the height grid, z 5168, x 4784, x -5008 and z -3568. A new place is no line here, but a file in pipeline/far/
    "grimmered-far-south.json",
    "grimmered-flats.json",
    "backa-far.json",  # see backa_far.py
    "grimmered-hill.json",
    "grimmered-dealer.json",
    "grimmered-school.json",
    "kristinedal-east.json",
    "rya-west.json",  # beyond x -5008, as rya-refinery.json (T61)
    "radasjon.json",
    "radasjon-north.json",
    "stensjon-far.json",
    "lansmansgarden-far.json",  # north of the grid, z -3568; cut out of what beyond_edge.py finds in "lansmansgardenhill"
    "works-west.json",  # the works west of Biskopsgården's (T66)
    "rya-refinery.json",  # beyond the western edge of the grid, x -5008 (T61)
    "rya-north.json",  # the yard north of it (T66)
    "lokattsbacken.json",
    "guldringen-west.json",
    "hagen-far-west.json",
    "hagen-shops.json",
    "hagen-coast.json",
    "pavelund-west.json",
    "onnered-north.json",
    "onnered-south.json",
]
AREAS, HEDGES, PAVING = HERE / "far-houses-areas.json", HERE / "far-hedges", HERE / "far-paving"
PAVING_UNIT = 0.2  # m, UNIT of far_drives.py


def lists():
    """The files of LISTS, and those that western_villas.py writes, one a place: a new place is a new file there, and no line here."""
    return [HERE / name for name in LISTS] + sorted((HERE / "far").glob("*-houses.json"))


def listed():
    """The houses of all lists, their courtyards among the rings as in far-houses.json."""
    return [{**{k: v for k, v in b.items() if k not in ("holes", "guess")}, "r": b["r"] if isinstance(b["r"][0], list) else [b["r"], *b.get("holes", [])]} for path in lists() for b in json.loads(path.read_text(encoding="utf-8"))]


def rows(items, indent=""):
    """One a line. The parts are indented and the whole is not: else git takes a part for the old file under a new name, and merges into it what a branch had added there."""
    return ",\n".join(indent + json.dumps(v, separators=(",", ":"), ensure_ascii=False) for v in items)


def write_areas(houses):
    AREAS.write_text(f'{{"buildings":[\n{rows(houses, " ")}\n]}}\n', encoding="utf-8")


def write_hedges(place, unit, hedges):
    HEDGES.mkdir(exist_ok=True)
    (HEDGES / f"{place}.json").write_text(f'{{"unit":{unit},"hedges":[\n{rows(hedges, " ")}\n]}}\n', encoding="utf-8")


def put(path, text):
    if not path.exists() or path.read_text(encoding="utf-8") != text:
        path.write_text(text, encoding="utf-8")
        print(f"{path.name}: {len(text) / 1e6:.2f} MB")


def main(data="public/data"):
    data = pathlib.Path(data)
    houses = json.loads(AREAS.read_text(encoding="utf-8"))["buildings"] + listed()
    put(data / "far-houses.json", f'{{"buildings":[\n{rows(houses)}\n]}}\n')
    parts = [json.loads(p.read_text(encoding="utf-8")) for p in sorted(HEDGES.glob("*.json"))]
    units = {p["unit"] for p in parts}
    if len(units) != 1:
        raise SystemExit(f"pipeline/far-hedges/: one unit for all, not {sorted(units)}")
    put(data / "far-hedges.json", f'{{"unit":{units.pop()},"hedges":[\n{rows(h for p in parts for h in p["hedges"])}\n]}}\n')
    pieces = sorted((r for p in PAVING.glob("*.json") for r in json.loads(p.read_text(encoding="utf-8"))), key=lambda r: (r[1][0], r[1][1], r[0]))
    put(data / "far-paving.json", f'{{"unit":{PAVING_UNIT},"paving":[\n{rows(pieces)}\n]}}\n')
    return houses


if __name__ == "__main__":
    print(len(main(*sys.argv[1:])), "houses")
