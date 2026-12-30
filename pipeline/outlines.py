"""Outlines of the districts of src/ui/map/districts.js, and of ground beyond them that plot_edges.py and garden_paving.py work on as well."""
import pathlib, re

import numpy as np
import shapely

# Name: west, south, east, north in metres. What lies in a district belongs to that district.
BEYOND = {
    "Torpa and Björkekärr, east of the outlines": (3901, 270, 4499, 1740),  # T67
    "Allotments by Delsjövägen": (3940, -1285, 4330, -985),  # T67
    "Björkekärr, eastern part": (4499, 270, 4784, 1740),  # T68
    "Utby, south of the railway": (3901, 1740, 4784, 2538),  # T68: Sävenäs and Fräntorp too, and the tracks
    "Björkekärr to Utby, east of the height grid": (4784, -4000, 5000, 2538),  # T68
    "Kålltorp to Utby, beyond the outlines": (3759, -4000, 4784, 2538),  # T68: for garden_paving.py; as far as the height grid reaches. North of z -270 plot_edges.py has it under the first three names above
    "North of Gulmårevägen": (-1725, 2690, -1470, 2990),  # T73
    "Gamlestaden, north of the outlines": (2000, 2500, 3200, 3450),  # T74
    "West of Grimmered": (-4340, -4710, -4000, -3030),  # T70
    "Skälltorp": (-505, 2540, -235, 3120),  # T65
    "Skälltorp north": (-645, 3120, -235, 3290),  # T65
    "Skälltorp top": (-645, 3290, -85, 3566),  # T65
    "Nya Varvet, eastern part": (-4340, -3030, -4000, -2500),  # T70
    "Påvelund, eastern part": (-4500, -5168, -4340, -2500),  # T70
    "Nya Varvet, western Hagen and Påvelund": (-5008, -5168, -4500, -2500),  # T69: as far as the height grid reaches
    "Grimmereds by and eastern Påvelund": (-5000, -5168, -4340, -4350),  # T70: for garden_paving.py; plot_edges.py has it under the two names above
    "Southern Tynnered, beyond the height grid": (-5000, -6752, -4000, -5168),  # T70
    "Bräcke, west of the outlines": (-4225, -800, -3973, -500),  # T51
    "Biskopsgården, west of the outlines": (-5005, -300, -4500, 1000),  # T66
    "Norra Biskopsgården, by Svarte mosse": (-5005, 1500, -4500, 2538),  # T59: as far as the height grid reaches
    "Biskopsgården and Tuve, beyond the outlines": (-4500, -450, -2600, 3200),  # T28
}
# The same for ground inside the wide outlines of others, which goes its own way
WITHIN = {"Ringön": (150, 1240, 880, 2015)}  # T43: yards of workshops, from the river up to the goods tracks; in the corners of Brunnsbo, Stampen and Kvillebäcken


def outlines():
    """{name: outline in metres, x east and y north}."""
    text = (pathlib.Path(__file__).resolve().parent.parent / "src/ui/map/districts.js").read_text(encoding="utf-8")
    ring = lambda numbers: np.reshape([int(v) for v in numbers.split(",")], (-1, 2)) * [1, -1]
    districts = {name: shapely.make_valid(shapely.Polygon(ring(numbers))) for name, numbers in re.findall(r"\['([^']+)', \[([-\d,]+)\]\]", text)}
    beyond = {}
    for name, box in BEYOND.items():
        box = shapely.box(*box)
        beyond[name] = max(shapely.get_parts(box - shapely.union_all([g for g in districts.values() if g.intersects(box)])), key=shapely.area)  # one piece, without scraps in the corners
    return districts | beyond | {name: shapely.box(*box) for name, box in WITHIN.items()}
