"""The shops round the crossing in Jättesten, two outlines on the map: the long house of 1954 with its low part, and the older shops whose two houses stand at an angle.
Outlines are the roof edges in the city's base map (CC0) less 0.4 m of eaves, heights those edges less the ground, as in ../measure_heights.py; where the low part ends, and where the long house grows wider, is read off the aerial photo of 2025 (CC0).
See ../split_blocks.py and docs/reference/jattesten.md."""

BLOCKS = [
    # Jättesten's shop and boiler house of 1954: a long house with a ridge, wider in its southern half, and the low part towards the yard
    ((-36317, 12444), 8, [
        (4, [-36487,12625,-36392,12654,-36336,12468,-36431,12439]),  # -3641,1255 north, 193 m2
        (4, [-36431,12439,-36308,12476,-36250,12272,-36368,12234]),  # -3634,1236 south, 269 m2
        (4.1, [-36250,12272,-36308,12476,-36283,12468,-36279,12476,-36249,12467,-36202,12318,-36159,12330,-36148,12289,-36247,12261], {"c": None}),  # -3624,1236 low part, 139 m2
    ]),
    # The older shops across the street: a house along it, one up the slope, and the link between them
    ((-36904, 12611), 12, [
        (5.7, [-36646,12311,-36755,12671,-36868,12637,-36767,12274]),  # -3676,1247 along the street, 460 m2
        (6.3, [-36901,12586,-37156,12533,-37181,12657,-36925,12709]),  # -3704,1262 up the slope, 328 m2
        (5.7, [-36911,12632,-36901,12586,-36830,12588,-36843,12635]),  # -3687,1261 link, 33 m2: its roof runs 2.4 m into the slope of the house along the street
    ]),
]
