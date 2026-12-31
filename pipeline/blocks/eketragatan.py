"""The four high houses at Eketrägatan and Äringsgatan in Kyrkbyn: a body from west to east in two halves, the eastern one deeper, and one from north to south whose roof
runs up into the eastern half: docs/reference/kyrkbyn-from-above.md. Walls from the map; which roof lies over which part from the city's aerial photo of 2025 (CC0).
The southern part reaches in under the roof of the eastern half, so that its ridge runs on to that one's. The eaves lie as high as in the city's survey (base map, CC0).
The form of the list is told in ../split_blocks.py."""

# A house in metres from its western corner, u along the northern body to the east, v to the south; it stands turned by 12 degrees.
WEST = [(0, 0), (0, -9.2), (9.4, -9.2), (9.4, 0)]
EAST = [(9.4, 0), (9.4, -12.4), (21.8, -12.4), (21.8, 0)]
SOUTH = [(5.8, 11.7), (5.8, 2.75), (9.1, 2.75), (9.1, 0), (10.5, 0), (10.5, -5.6), (20.7, -5.6), (20.7, 0), (24.2, 0), (24.2, 9), (18.4, 9), (18.4, 11.7)]
COS, SIN = 0.978, 0.21


def house(first, west, *heights):
    """`first`: the map's first corner, `west`: the western one, in decimetres; heights of the walls of WEST, EAST and SOUTH, each over its own ground."""
    ring = lambda part: [round(c) for u, v in part for c in (west[0] + 10 * (u * COS - v * SIN), west[1] - 10 * (u * SIN + v * COS))]
    return (first, 14, [(height, ring(part)) for height, part in zip(heights, (WEST, EAST, SOUTH))])


BLOCKS = [
    house((-34934, 4173), (-35052, 4072), 20.7, 20.7, 19.3),
    house((-35003, 3626), (-35121, 3525), 20.6, 20.4, 19.2),
    house((-35076, 3056), (-35194, 2955), 20.6, 20.4, 19.2),
    house((-34660, 2858), (-34750, 2751), 19.8, 18.8, 18.0),
]
