"""Three outlines on Trädgårdsgatan by Kungsportsplatsen, cut by the yards in the city's base map and the roofs in its aerial photo of 2025 (both CC0) (T40).
The form is that of BLOCKS in split_blocks.py. docs/reference/centre-from-above.md"""
BLOCKS = [
    # The corner house with the round turret: its yard of five sides, off the base map
    ((2707, -2758), 7, [
        (14.6, [2548,-2624,2536,-2608,2533,-2591,2538,-2570,2606,-2407,2885,-2519,2707,-2758], [2781,-2535,2696,-2503,2681,-2544,2686,-2573,2739,-2615,2785,-2557]),
    ]),
    # The cream house: a front building, a terrace against the houses behind, an open yard between them. The base map draws one line over the whole block's fronts,
    # so 17.6 m was never its height: 10.9 off a photo
    ((3013, -2578, 2805, -2842), 4, [  # two corners: the court beside it begins at the same one
        (10.9, [2805,-2842,2707,-2758,2770,-2674,2870,-2760]),
        (5.0, [2885,-2519,3013,-2578,2985,-2613,2908,-2578,2845,-2655,2800,-2634], {"rc": "#E4E3DF"}),
    ]),
    # The red house: low to the street, higher round its yard, whose edges the base map has at 16.9 to 18.1 m above the sea
    ((3059, -2836), 4, [
        (9.5, [2942,-2953,2805,-2842,2855,-2779,2999,-2896]),
        (13.4, [2999,-2896,2855,-2779,3013,-2578,3059,-2836], [2919,-2770,2965,-2713,2974,-2723,3016,-2758,3006,-2767,3008,-2788,3012,-2792,2986,-2815,2963,-2810,2929,-2779], {"rc": "#9AA09F"}),
    ]),
]
