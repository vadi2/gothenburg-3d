"""Ringön, two white tent halls that stand in the yards of T36 (src/yards/ringon-yards.js) and that the map had as a hut or not at all.
Corners off the city's aerial photo of 2025, to about half a metre; heights from their shadows, to a metre. See split_blocks.py."""

BLOCKS = [
    # The stone yard on Stenkolsgatan: a hall of 14 x 30 m, where the map has a hut of 3 m
    ((1496, 13022), 4, [
        (7.5, [1580,13020,1453,12940,1302,13210,1430,13277]),
    ]),
    # The yard of scaffolding by the river: its shed stands apart from the long hall beside it
    ((9788, 17729), 8, [
        (8.2, [9885,17568,9728,17473,9778,17389,8785,16789,8460,17327,9454,17927,9630,17634,9788,17729]),
        (5.2, [10068,17135,10200,17205,10250,17125,10115,17038]),
    ]),
]
