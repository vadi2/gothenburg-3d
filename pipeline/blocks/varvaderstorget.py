"""Vårväderstorget (-4440, -585), T66: two rows of shops that step down the hill, each step a part with a floor and a roof of its own, and the larger house in the south-east.
The map draws them out to the edge of their canopies towards the square, and the eastern row about 2.4 m too far east; the walls here are where the city's aerial photo of 2025
has the edges of the roofs. The form is that of BLOCKS in split_blocks.py."""

BLOCKS = [
    ((-44274, 6477), 14, [  # the western row
        (6.4, [-44297, 6483, -44472, 6530, -44597, 6102, -44426, 6048]),
        (6.4, [-44454, 6057, -44628, 6112, -44751, 5693, -44579, 5635]),
        (6.4, [-44608, 5645, -44780, 5703, -44905, 5300, -44732, 5246]),
    ]),
    ((-43981, 6351), 8, [  # the eastern row
        (6.4, [-44004, 6358, -44169, 6412, -44297, 6016, -44129, 5969]),
        (6.4, [-44101, 5961, -44253, 6003, -44383, 5599, -44234, 5550]),
    ]),
    ((-44102, 5437), 6, [  # the house in the south-east, with the link to the row
        (7.8, [-44102, 5437, -44288, 5494, -44267, 5560, -44343, 5585, -44477, 5155, -44143, 5051, -44064, 5306, -44136, 5329]),
    ]),
]
