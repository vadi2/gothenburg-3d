"""Hotel Heden: the map has one flat outline round two yards and a second one across its north-western corner. Real: wings of one floor, each under a ridge of its own, docs/reference/heden.md.
Joints from the city's aerial photo of 2025; heights by eye from an air photo of about 2020. A wing runs in under the ridge of the one it meets. The form is that of BLOCKS in split_blocks.py."""
BLOCKS = [
    ((8270, -5745), 43, [
        (3.9, [8820,-6208,8820,-6649,8963,-6649,8963,-6208]),  # the long eastern wing, southern part
        (3.9, [8747,-5720,8747,-6208,8892,-6208,8892,-5720]),  # the eastern wing, northern part
        (3.9, [8370,-6018,8370,-6150,8775,-6150,8775,-6018]),  # the wing between the two yards
        (3.9, [8245,-5745,8245,-6376,8371,-6376,8371,-5745]),  # the western wing
        (3.9, [8288,-6288,8288,-6446,8625,-6446,8625,-6288]),  # from there along the second yard
        (3.9, [8474,-6506,8474,-6649,8845,-6649,8845,-6506]),  # the southern wing
        (3.9, [8474,-6446,8474,-6530,8606,-6530,8606,-6446]),  # its link to the north
        (3.9, [8625,-6150,8625,-6418,8845,-6418,8845,-6150]),  # the hall in the middle
        (3.6, [9014,-6152,8973,-6176,8973,-6222,9014,-6246,9055,-6222,9055,-6176]),  # three round rooms under copper: two at the entrance
        (3.6, [9014,-6250,8973,-6274,8973,-6321,9014,-6344,9055,-6321,9055,-6274]),
        (3.4, [8820,-6428,8798,-6406,8766,-6406,8744,-6428,8744,-6460,8766,-6482,8798,-6482,8820,-6460]),  # and one in the small yard
        (3.1, [8963,-6210,8963,-6340,8986,-6340,8986,-6210]),  # the entrance between them
    ]),
    ((8535, -5890), 9, [
        (3.9, [8270,-5720,8270,-5890,8810,-5890,8810,-5720]),  # the northern wing
    ]),
]
