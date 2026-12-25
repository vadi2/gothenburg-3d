"""The block between Vasagatan and Kristinelundsgatan, on Södra Vägen: docs/reference/lorensbergsgatan.md.
Walls and heights off the city's base map (Baskarta, CC0). The map drew the first two houses joined 2.3 m too far south-east
(and the second one's far end 1.4 m), no low part round the yard, and
the corners of the first one out to where its upper floors hang over: on the ground they are cut off. The form is that of BLOCKS in split_blocks.py."""
E = {"e": 1, "ro": None}  # height at the eaves
BLOCKS = [
    # Offices and flats of the 1970s, and the part of two floors that closes the yard
    ((5654, -6805), 9, [
        (20.9, [5406,-7088,5312,-6965,5317,-6922,5529,-6750,5574,-6751,5926,-7066,5810,-7196,5752,-7165,5760,-7156,5559,-6969], E),
        (7.7, [5559,-6969,5760,-7156,5752,-7165,5725,-7188,5701,-7162,5549,-7285,5406,-7088], E),
    ]),
    # Flats of the 1930s
    ((6108, -7229), 6, [
        (20.9, [6010,-7314,5886,-7197,5854,-7231,5826,-7205,5810,-7196,5926,-7066,6098,-7220], E),
    ]),
]
