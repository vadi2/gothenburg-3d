"""The blocks at Lorensbergsgatan: two corner houses that the map draws as one height each. docs/reference/lorensbergsgatan.md.
The joints are the inner corners of the outlines; the heights are measured in the facade drawings of the city museum's report of 2022. The form is that of BLOCKS in split_blocks.py."""
E = {"e": 1, "g": None}  # height at the eaves
BLOCKS = [
    # The corner of Vasagatan, 1964: a slab of six floors and a low part beside it
    ((5187, -7015), 6, [
        (19.9, [5187,-7015,5281,-7136,5200,-7199,5139,-7247,5045,-7125], E),
        (10.6, [5281,-7136,5366,-7247,5286,-7310,5200,-7199], E),
    ]),
    # The corner of Engelbrektsgatan, 1935: six floors, but four on Lorensbergsgatan
    ((7376, -8419), 9, [
        (19.9, [7376,-8419,6780,-8876,6756,-8874,6681,-8777,6801,-8692,7155,-8421,7055,-8310,7163,-8192], E),
        (13.4, [6681,-8777,6502,-8543,6619,-8456,6801,-8692], E),
    ]),
]
