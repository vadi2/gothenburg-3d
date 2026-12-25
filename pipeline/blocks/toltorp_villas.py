"""Four villas in the west of Toltorp that the map draws in one piece, though their parts have roofs of their own. Cut along the edges of the roofs in the aerial photos of 2017 and 2021
(docs/reference/toltorp.md); the heights are the map's guess for the whole house, a floor for the low parts;
those of the fourth, which stands on a slope, are chosen so that its middle is highest and no wall is buried."""
BLOCKS = [
    ((8224, -36156), 6, [
        (3.6, [8206, -36021, 8277, -36060, 8195, -36211, 8124, -36171], {"rs": "gabled"}),
        (2.8, [8224, -36156, 8276, -36184, 8246, -36239, 8195, -36211], {"rs": "flat"}),  # a low room under a white roof
    ]),
    ((3907, -37967), 10, [
        (3.9, [3907, -37967, 3949, -38010, 3910, -38048, 3835, -37970, 3896, -37910, 3930, -37945], {"rs": "gabled", "rx": None}),  # the older half in the north-east
        (3.6, [3910, -38048, 3878, -38080, 3846, -38047, 3803, -38089, 3742, -38027, 3791, -37980, 3808, -37997, 3835, -37970], {"rs": "flat", "rx": None}),
    ]),
    ((9253, -33187), 8, [
        (4.6, [9253, -33190, 9157, -33190, 9157, -33121, 9252, -33120], {"rs": "gabled"}),
        (4.6, [9135, -33192, 9136, -33277, 9235, -33277, 9235, -33190], {"rs": "gabled"}),
        (3, [9235, -33190, 9235, -33277, 9277, -33276, 9276, -33187, 9253, -33187], {"rs": "flat"}),  # the room beside them under a red roof
    ]),
    ((5516, -39837), 8, [  # flat roofs in steps; the middle one stands highest
        (3, [5516, -39837, 5486, -39789, 5524, -39765, 5554, -39813], {"rs": "flat"}),
        (3.3, [5554, -39813, 5524, -39765, 5571, -39736, 5601, -39784], {"rs": "flat"}),
        (7.3, [5601, -39784, 5571, -39736, 5631, -39698, 5698, -39805, 5638, -39843], {"rs": "flat"}),
        (6.3, [5631, -39698, 5698, -39657, 5733, -39712, 5750, -39701, 5782, -39753, 5698, -39805], {"rs": "flat"}),
    ]),
]
