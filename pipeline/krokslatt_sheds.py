"""Adds the garages, sheds, halls and small houses that Overture's map misses, in Krokslätt (docs/reference/molndalsvagen.md) or, with a list of its own, elsewhere.

Usage: python3 -I pipeline/krokslatt_sheds.py [DATA_DIR [LIST]]   (default: public/data krokslatt-sheds.json; twice changes nothing)
       python3 -I pipeline/krokslatt_sheds.py public/data skar-sheds.json   (Skår and Kallebäck, docs/reference/skar.md)
       python3 -I pipeline/krokslatt_sheds.py public/data krokslatt-north-sheds.json   (by the river and Eklandagatan, docs/reference/krokslatt-north.md)
       ... railway-works.json   (the works beyond the northern edge, after `beyond_edge.py roofs` for railwayworks and brookworks; docs/reference/railway-works.md)
       ... railway-works-north.json   (farther north, after `beyond_edge.py roofs` for northworks; same page)
       ... skalltorp-sheds.json, skalltorp-north-sheds.json, skalltorp-top-sheds.json   (garages and wings of the villas there, after `beyond_edge.py roofs` for skalltorp; same page)
       ... krokslatt-survey.json   (small houses in southern Krokslätt that the base map has, docs/reference/krokslatt-survey.md)
       ... krokslatt-north-canopies.json   (open roofs on posts there, same page)
       ... krokslatt-north-plant.json   (the plant house by Rusthållarebacken, on its real walls, same page)
       ... krokslatt-north-porch-roofs.json   (tall roofs over the doors of Olofshöjd, same page)
       python3 -I pipeline/krokslatt_sheds.py public/data south-edge.json   (beyond the map's edge in Mölndal, docs/reference/south-edge.md)
       ... karralund-sheds.json   (docs/reference/karralund.md)
       ... hogsbo-canopies.json   (open roofs in the yards of two schools in Högsbotorp and on Högsbohöjd, off the aerial photo of 2025)
       ... grimmered-west-sheds.json   (Grimmered south of z 3650 and west of it, docs/reference/grimmered.md)
       ... grimmered-estates.json, grimmered-north-west.json, grimmered-works.json, grimmered-villas.json, grimmered-black-rows.json, grimmered-south-works.json   (west and south of that, same page)
       ... grimmered-on-the-survey.json   (southern Grimmered, after all of these: houses that stood beside their place, and sheds with no roof there; same page)
       ... hagen-west.json   (Hagen west of that, after grimmered-villas.json, whose five rows of terraces it replaces; docs/reference/hagen.md)
       ... hagen-church.json   (Hagen's hill, church and school, docs/reference/hagen.md)
       ... nya-varvet.json   (the old naval station and the villas round it, docs/reference/nya-varvet.md)
       ... nya-varvet-east.json   (the middle of Långa längan and its eastern wing, same page)
       ... nya-varvet-quays.json   (what stands by its quays, north of those, same page)
       ... bracke-villas.json   (Bräcke beyond the old western edge of the map, docs/reference/bracke-villas.md)
       ... pavelund.json   (Påvelund by the edge of the map, docs/reference/pavelund.md)
       ... hagen-edge.json   (the last of Hagen before the height grid ends, docs/reference/hagen.md)
       ... kalltorp-sheds.json, kalltorp-canopies.json   (docs/reference/kalltorp.md)
       ... harlanda-sheds.json, harlanda-canopies.json, harlanda-annexes.json   (docs/reference/harlanda.md)
       ... anggarden-canopies.json   (open roofs in Änggården, docs/reference/anggarden.md)
       ... toltorp-west.json, toltorp-east.json   (the halves of Toltorp, docs/reference/toltorp.md)
       ... toltorp-edge.json, toltorp-south-edge.json, toltorp-far-villas.json   (Toltorp beyond the southern edge, the same document)
       ... bifrost.json   (Bifrost in Mölndal beyond the southern edge, docs/reference/bifrost.md)
       ... gruvgatan.json   (Gruvgatan in Högsbo beyond the southern edge, docs/reference/gruvgatan.md)
       ... slatta-damm-sheds.json   (docs/reference/slatta-damm.md)
       ... hisingen-west-sheds.json   (Hisingen west of x -2600, docs/reference/hisingen-west-sheds.md)
       ... hisingen-west-canopies.json   (open roofs on posts there, after the sheds, same page)
       ... gamlestaden-lunden-sheds.json   (Stampen, Olskroken, Gamlestaden, Bagaregården and Lunden, docs/reference/bagaregarden.md)
       ... molndal-edge-sheds.json   (between Krokslätt and the motorway's far side, docs/reference/molndal-edge.md)
       ... molndal-edge-south.json   (east of the river at the southern end of the same ground, same page)
       ... lackareback.json   (beyond the map's corner in Mölndal, docs/reference/lackareback.md)
       ... kikas-hill.json   (the new homes on the hill there, after lackareback.json, same page)
       ... biskopsgarden-west.json   (Biskopsgården west of x -4500, docs/reference/biskopsgarden.md)
       ... rya.json, rya-works.json, rya-sewage.json, rya-tanks.json   (Rya beyond the western edge, docs/reference/rya.md)
       ... lackareback-rest.json   (the court, the waterworks and the newest terraces there, same page)
       ... brunnsbo-hills.json   (behind Brunnsbo, after beyond_edge.py ... brunnsbohills, docs/reference/brunnsbo.md)
       ... brunnsbo-north.json   (north of these, after beyond_edge.py ... brunnsbonorth)
       ... backa-sheds.json   (north of these, after beyond_edge.py ... selma; then backa_far.py)
       ... delsjon.json   (Skatås, after beyond_edge.py ... southeast, docs/reference/delsjon.md)
       ... bosgarden.json   (beyond the map's southern edge in Mölndal, docs/reference/bosgarden.md)
       ... stensjon.json   (the villas and the church east of there, docs/reference/stensjon.md)
       ... enerbacken.json   (the bent slabs south of Bosgården, docs/reference/enerbacken.md)
       ... kristinedal.json   (beyond the map's corner in Mölndal, docs/reference/kristinedal.md)
       ... svarte-mosse-sheds.json   (the sheds by the wooden rows of Solvädersbyn, and houses there that stood beside their place; after beyond_edge.py ... farwest, docs/reference/svarte-mosse.md)
       ... annedal-shed.json   (the shed by the ball court at Annedalsskolan, off the photo of 2025; its height is a guess)
       ... garden-cafe.json   (Trädgårdsföreningen: on the café's terrace stands no house, on the photos of 2021 and 2025)
       ... landala-places.json   (villas and long blocks of Landala that stood beside their place, docs/reference/landala.md)

       ... old-river-garages.json   (the garages by the old river, docs/reference/torpa.md)

A list has one house a line: r: outline in dm, x east and y north; h: height in dm; c: class; k: roof colour, if it could be read; e: 1 if the height is measured;
g: 1 if it is a guess; rs: form of the roof, if it is not flat; mh: height in dm of the free way under a house that bridges a street; holes: outlines of its yards, the other way round. Or gone: the first corner of an outline of the map with no house there now.
Or moved: the first corner of an outline of the map that lies beside its house, and by: how far it has to go, east and north; c: its class, if the map has none or a wrong one.
Or measured: the first corner of an outline of the map whose height was a guess, and h: the measured one.
"""
import json, pathlib, sys

import numpy as np
import shapely

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import pack
from roof_colours import middle_m


def shape(b):
    walls, *yards = (np.array(ring).reshape(-1, 2) for ring in b["r"])
    return shapely.make_valid(shapely.Polygon(walls, yards))  # a shed in a yard is not inside the house


def shift_houses(houses, roofs, moved):
    """Puts each outline over its house, and the row with its roof colour with it."""
    colours = {tuple(r["p"]): r for r in roofs}
    for b in houses:
        if row := moved.get(tuple(b["r"][0][:2])):
            by = row["by"]
            if "c" in row:
                b["c"] = row["c"]
            colour = colours.get(middle_m(b))
            b["r"] = [[v + by[i % 2] for i, v in enumerate(ring)] for ring in b["r"]]
            if colour:
                colour["p"] = list(middle_m(b))


def main(data, name="krokslatt-sheds.json"):
    rows = json.loads(pathlib.Path(__file__).with_name(name).read_text())
    sheds, gone = [s for s in rows if "r" in s], {tuple(s["gone"]) for s in rows if "gone" in s}
    city, colours = (json.loads((data / f"{layer}.json").read_text()) for layer in ("buildings", "roofs"))
    shift_houses(city["buildings"], colours["roofs"], {tuple(s["moved"]): s for s in rows if "moved" in s})
    old = [b for b in city["buildings"] if tuple(b["r"][0][:2]) not in gone]
    heights = {tuple(s["measured"]): s["h"] for s in rows if "measured" in s}
    for b in old:
        if h := heights.get(tuple(b["r"][0][:2])):
            b.update(h=h, g=1, e=1)
    tree = shapely.STRtree([shape(b) for b in old])
    behind, roofs = {}, {}  # behind: number of the nearest house -> the new ones that follow it in the file
    for s in sheds:
        new = {"r": [s["r"], *s.get("holes", [])], "h": s["h"], "c": s["c"], **({"g": 1, "e": 1} if s.get("e") else {}), **{f: s[f] for f in ("g", "rs", "mh") if f in s}, "new": 1}  # g: the map did not say it, e: measured; "new": see pack.py
        over = tree.query(shape(new).representative_point(), predicate="within")
        if len(over):  # there already, perhaps moved a little off a street since
            new = old[over[0]]
        else:
            behind.setdefault(int(tree.nearest(shape(new))), []).append(new)
        if "k" in s:
            roofs[middle_m(new)] = s["k"]
    city["buildings"] = [b for i, o in enumerate(old) for b in (o, *behind.get(i, []))]
    # Each colour goes behind that of the nearest roof, and no other line of the file moves: a pull request that sorts it conflicts with every other one.
    rows = [{**r, "k": roofs.pop(tuple(r["p"]), r["k"])} for r in colours["roofs"]]
    places, following = shapely.STRtree(shapely.points([r["p"] for r in rows])), {}
    for p, k in roofs.items():
        following.setdefault(int(places.nearest(shapely.Point(p))), []).append({"p": list(p), "k": k, "new": 1})
    colours["roofs"] = [r for i, o in enumerate(rows) for r in (o, *following.get(i, []))]
    pack.write_layer(data / "buildings.json", city)
    pack.write_layer(data / "roofs.json", colours)
    print(f"{sum(map(len, behind.values()))} of {len(sheds)} houses added")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/data"), *sys.argv[2:3])
