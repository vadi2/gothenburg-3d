"""The old corner house between Skeppsbron and Stora Badhusgatan, cut into its two wings, the lower end of the southern one and the flat part in the yard.
Outlines and heights: the roof edges in the city's base map (CC0), less the ground, 2 m above the sea. Which part has which roof is read off its aerial photo of 2025; the lower end's eaves off a photo from
Skeppsbron, 3 m below the edge in the base map, which is that of the flat top of its mansard. See split_blocks.py."""

BLOCKS = [
    ((-6886, -3528), 10, [
        (21, [-6672, -3260, -6829, -3431, -6725, -3507, -6577, -3347], {"rs": "gabled"}),  # north-western wing, along the car park
        (21, [-6902, -3506, -6757, -3613, -6698, -3527, -6725, -3507, -6829, -3431], {"rs": "gabled"}),  # south-western wing
        (10.4, [-6757, -3613, -6701, -3649, -6635, -3556, -6698, -3527], {"rs": "flat"}),  # its lower end
    ]),
    ((-6703, -3546), 6, [
        (3.2, [-6577, -3347, -6725, -3507, -6698, -3527, -6635, -3556, -6519, -3401], {"rs": "flat"}),  # in the yard
    ]),
]
