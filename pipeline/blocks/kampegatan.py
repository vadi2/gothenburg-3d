"""The office by Kilsgatan whose courtyard has a roof of its own, 10 m lower, with sedum on it; the map draws it as one outline of one height.
Corners and heights: the city's aerial photo of 2025, the depth of the yard by the shadow in it. What stands on the roofs: src/buildings/districts/quay-tops.js."""

# "s", "wa", "wh": what the pieces of one building share, see station_south.py
OFFICE = {"s": 239270, "wa": 5928, "wh": 161, "rs": "flat"}

BLOCKS = [
    ((3679, 7365), 8, [
        (16.1, [3711,7228,3189,6872,3135,6953,3085,6917,2682,7514,3291,7931,3396,7777,2930,7460,3200,7030,3639,7339], OFFICE),
        (5.8, [3639,7339,3200,7030,2930,7460,3396,7777,3679,7365], OFFICE),
    ]),
]
