"""Kvillebäcken's tower of 16 floors, which the map draws as one house with the wing along the street, the low planted wing and the link beside it.
Heights from how far the roofs lean in the city's aerial photos of 2023 and 2025. The model is src/features/landmarks/kvillebacken-tower.js. See split_blocks.py."""

BLOCKS = [
    ((-11554, 18221), 11, [
        (48.1, [-11552,17858,-11700,17865,-11700,18093,-11597,18093,-11563,18007,-11551,17909]),  # -1163,-1795: the tower
        (22.1, [-11700,18093,-11699,18314,-11596,18310,-11596,18220,-11597,18093]),  # -1165,-1820
        (4.9, [-11551,17909,-11563,18007,-11356,17997,-11360,17901]),  # -1145,-1795
        (3.9, [-11596,18220,-11596,18310,-11552,18308,-11554,18221]),  # -1157,-1826
    ]),
]
