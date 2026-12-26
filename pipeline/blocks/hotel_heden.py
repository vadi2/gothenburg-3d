"""Hotel Heden: the map has one flat outline round three yards. Real: wings of one floor, each under a ridge of its own, docs/reference/heden.md.
Joints from the city's aerial photo of 2025; heights by eye from an air photo of about 2020. The northern wing runs in under the ridge it meets, 2 dm behind its wall; the others end at the wall. The form is that of BLOCKS in split_blocks.py."""
E = {"e": 1, "g": None}  # height at the eaves
BLOCKS = [
    ((8272, -6407), 36, [
        (3.9, [8820,-6208,8820,-6649,8963,-6649,8963,-6208], E),  # the long eastern wing, southern part
        (3.9, [8747,-5720,8747,-6208,8892,-6208,8892,-5720], E),  # the eastern wing, northern part
        (3.9, [8370,-6018,8370,-6150,8755,-6150,8755,-6018], E),  # the wing between the two yards
        (3.9, [8245,-5745,8245,-6376,8371,-6376,8371,-5745], E),  # the western wing
        (3.9, [8288,-6288,8288,-6446,8645,-6446,8645,-6288], E),  # from there along the second yard
        (3.9, [8474,-6506,8474,-6649,8820,-6649,8820,-6506], E),  # the southern wing
        (3.9, [8474,-6446,8474,-6506,8606,-6506,8606,-6446], E),  # its link to the north
        (3.9, [8645,-6150,8645,-6418,8845,-6418,8845,-6150], E),  # the hall in the middle
        (3.6, [9014,-6152,8973,-6176,8973,-6222,9014,-6246,9055,-6222,9055,-6176], E),  # three round rooms under copper: two at the entrance
        (3.6, [9014,-6250,8973,-6274,8973,-6321,9014,-6344,9055,-6321,9055,-6274], E),
        (3.4, [8820,-6428,8798,-6406,8766,-6406,8744,-6428,8744,-6460,8766,-6482,8798,-6482,8820,-6460], E),  # and one in the small yard
        (3.1, [8963,-6210,8963,-6340,8973,-6340,8973,-6210], E),  # the entrance between them
        (3.9, [8270,-5722,8270,-5890,8810,-5890,8810,-5722], E),  # the northern wing
    ]),
]
