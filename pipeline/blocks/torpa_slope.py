# The terraced house at Torpa's supermarket (T67), which climbs 11 m from its garden to the road: a step of flats every 7 m or so and a wing along the road. Outline, ground and
# eaves at both ends are the city's base map; where one step ends and the next begins follows the terraces in the photo of 2025, to about a metre.
# The game's ground climbs only 6 m here, so the steps are lower than the real ones: heights are from the lower end of each step (`street`) up to roofs 3 m apart.
O, U, V = (4153.3, 810.4), (0.796, -0.605), (0.605, 0.796)  # its western corner, along the garden and up the hill


def part(*uv):
    return [round((O[k] + u * U[k] + v * V[k]) * 10) for u, v in uv for k in (0, 1)]


BLOCKS = [
    ((41777, 8303), 6, [
        (4.0, part((0, 0), (51.4, 0), (51.4, 7), (0, 7))),
        (5.6, part((0, 7), (51.4, 7), (51.4, 13.5), (0, 13.5))),
        (6.7, part((7.3, 13.5), (51.4, 13.5), (51.4, 19), (7.3, 19))),
        (5.3, part((0, 13.5), (7.3, 13.5), (7.3, 30.6), (0, 30.6))),
    ]),
]
