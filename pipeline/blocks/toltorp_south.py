"""The brick school by Toltorpsgatan in Mölndal, "nya huset" of Toltorpsskolan, at (1035, 4143): four wings under one hipped roof, and in the middle a court with a glass roof (T63).
Off the city's aerial photo of 2021 (CC0); the height at the eaves from its shadow, that of the glass is a guess (docs/reference/toltorp.md).
And the chain of houses by Krokslättsgatan, at (1282, 3657): the map leaves gaps in it, and has three houses of different heights as one. Off the photos of 2017 and 2021; heights guessed."""
COURT = [10380, -41388, 10453, -41456, 10416, -41500, 10335, -41415]
BLOCKS = [
    ((10099, -41399), 4, [
        (7, [10295, -41187, 10099, -41399, 10396, -41675, 10593, -41463], COURT, {"e": 1, "rs": "hipped"}),
        (8.3, COURT, {"e": 1, "rs": "gabled"}),
    ]),
    ((12869, -36535), 4, [(2.6, [12842, -36602, 12882, -36542, 12807, -36495, 12769, -36554])]),  # the garage, as wide as from house to house
    ((12806, -36659), 10, [
        (3.6, [12885, -36710, 12947, -36612, 12868, -36561, 12806, -36659], {"rs": "gabled"}),
        (2.8, [12868, -36561, 12934, -36603, 12930, -36593, 12942, -36549, 12898, -36521], {"rs": "flat"}),
        (2.8, [12930, -36593, 12998, -36638, 13022, -36601, 12942, -36549], {"rs": "gabled"}),
        (2.4, [12941, -36623, 12988, -36654, 12998, -36638, 12947, -36604], {"rs": "flat"}),
    ]),
]
