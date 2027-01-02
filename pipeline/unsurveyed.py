"""What western_villas.py needs for a place that the city's survey does not cover, in Partille and Mölndal (T67): outlines from Overture Maps, heights off shadows, by the floors on the map, or a guess.

A place asks for it with "unsurveyed": 1 in pipeline/far/<place>.json; "year": 2021, for the photo of 2025 ends at the border. "seen" then takes a height too: [x, z, class, words, m to the eaves], and the class "gone" for what is no house. "drawn" has houses that the map does not have, or has as one with others: [[x, z, x, z, ...], class, words, m to the eaves], in the place of what the map has there.
The outlines were drawn after an older photo: beside 133 houses of the survey in Sävenäs they lie 1.3 m too far south (TRUE_NORTH), and the roofs in the photo of 2021 up to 6 m from them, as the houses lean there. leaning() finds how, from each house and those round it.
That is for shape, colour and shadow only. The house stays where the map has it, among streets and neighbours of the same map.
"""
import pathlib, sys

import numpy as np
import pyarrow.parquet as pq
import shapely
import shapely.affinity

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # -I leaves the script's folder out
import beyond_edge as edge
import roof_colours
from shadow_heights import Shadows

ROUND = 200  # m round a place that is fetched as well
FLOOR, FOOT = 2.8, 0.3  # m: a floor of a block of flats, and what lies under the lowest
SMALL, HUT, VILLA = 45, 14, 260  # m2: smaller is a garage, or without room for a car an annexe; larger is no villa
SHED = 2.4  # m
END = 6366  # m: there the ground of outskirts.bin ends in the east, and with it streets and drives (ways_to_houses.py). A house that goes on beyond it is listed whole: far_layers.py cuts it at the rim, or leaves it out
LOW = {"garage", "garages", "shed", "carport", "roof", "shelter", "service"}
FLOORS = {"apartments": 3, "school": 2, "terrace": 2}  # where the map does not say it; all else has one
TRUE_NORTH = 1.3  # m
ASIDE = [(x, y) for x in np.arange(-2.5, 2.6, 0.5) for y in np.arange(-3, 6.1, 0.5)]  # m east and south: where a roof may lie beside its outline
NEAR = 9  # so many houses, itself among them, have a say in how one leans: more, and those on the other side of a seam in the photo do too


class Unsurveyed:
    def __init__(self, raw, data, name, area, photo, per_m, drawn=()):
        x0, y0, x1, y1 = area.buffer(ROUND).bounds
        path = raw / f"mapped-{name}.parquet"
        edge.fetch(path, (x0, y0, x1, y1))
        self.shapes, self.rows = [], []
        for r in pq.read_table(path).to_pylist():
            if r["is_underground"]:
                continue
            for p in edge.polys(edge.proj_geom(shapely.from_wkb(r["geometry"]))):
                if area.contains(p.centroid):
                    self.shapes.append(shapely.Polygon(p.exterior))
                    self.rows.append(r)
        self.drawn = {}  # by the number of the outline: class, words, height
        for ring, *told in drawn:
            self.drawn[len(self.shapes)] = told
            self.shapes.append(shapely.Polygon(np.array(ring).reshape(-1, 2) * (1, -1)))
            self.rows.append({"class": told[0], "num_floors": None})
        self.shadows = Shadows(raw, data)
        self.beside = leaning(self.shapes, photo, per_m)

    def by_turn(self):
        """The numbers of the outlines, those drawn by hand first and in their order, for the first has the ground; then the largest."""
        return [*self.drawn, *(k for k in np.argsort(-shapely.area(self.shapes)) if k not in self.drawn)]

    def told(self, k):
        """Class, words and height of a house of which "seen" says nothing."""
        return self.drawn.get(k) or (self.kind(k), None)

    def kind(self, k):
        """The class of a house: the map's, or by its size."""
        size, c = self.shapes[k].area, self.rows[k]["class"]
        if c in ("shelter", "roof", "service"):
            return "shed"
        if c in (None, "detached", "residential") and size < SMALL:
            return "garage" if size >= HUT else "annexe"
        return c or ("detached" if size < VILLA else None)

    def height(self, k, c, p):
        """m to the eaves."""
        floors = self.rows[k]["num_floors"]
        if c in LOW or p.area < SMALL:
            return SHED
        if c in ("detached", "semidetached_house"):
            return self.shadows.at(shapely.affinity.translate(p, 0, TRUE_NORTH))
        return FOOT + FLOOR * (floors or FLOORS.get(c, 1))


def leaning(shapes, photo, per_m):
    """For each outline how far beside it, m east and south, its roof lies in the photo: where the outline fits best on edges in the picture, its own fit and that of its neighbours added up."""
    fits = []
    for p in shapes:
        x0, y0, x1, y1 = (round(v) for v in p.buffer(8).bounds)
        px, ring = photo.crop(x0, y0, x1, y1), np.array([((x - x0) * per_m, (y1 - y) * per_m) for x, y in p.exterior.coords[:-1]])
        fit = np.array([roof_colours.edges(px, ring + np.array(at) * per_m) for at in ASIDE])
        fits.append((fit - fit.mean()) / (fit.std() + 1e-6))
    fits, spots = np.array(fits), shapely.get_coordinates(shapely.centroid(shapes))
    return [ASIDE[int(np.argmax(fits[k] + fits[np.argsort(np.hypot(*(spots - spots[k]).T))[:NEAR]].mean(0) * 2))] for k in range(len(shapes))]
