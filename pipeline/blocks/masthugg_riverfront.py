"""The river front of Masthugget, cut by height: the ferry terminal, the parking house Koffen with the ramp round its south side, and the office house beside Amerikahuset with its sunken terrace.
Outlines and heights: the roof edges in the city's base map (CC0), less the ground under them, 2.0 to 2.2 m. The ends of the terrace are off its aerial photo of 2025, its depth off the shadow there. Where the footbridges and the lane through
the terminal meet its walls (src/bridges/indoors.js), those stand on the lines of the street map instead, up to 3.5 m further in. See split_blocks.py."""

FLAT = {"rs": "flat"}
PART = {"rs": "flat", "n": None}  # the name stays with the first piece
BLOCKS = [
    ((-13135, -6867), 24, [
        (16.2, [-12746, -6825, -12803, -6547, -12270, -6436, -12213, -6714], FLAT),  # the middle, a floor higher than the rest
        (12.7, [-12784, -6640, -12951, -6675, -12980, -6529, -12101, -6355, -12073, -6492, -12251, -6528, -12270, -6436, -12803, -6547], PART),  # towards the quay
        (13.1, [-12768, -6717, -13130, -6793, -13106, -6915, -12748, -6841, -12746, -6825], PART),  # west wing
        (9.3, [-12098, -6616, -12092, -6650, -12195, -6670, -12182, -6727, -12515, -6796, -12513, -6777, -12213, -6714, -12228, -6643], PART),  # the way in from the street
    ]),
    ((-12589, -7640), 16, [
        (14.6, [-13171, -7702, -13223, -7385, -12700, -7282, -12602, -7260, -12594, -7335, -12548, -7581, -12597, -7590, -12596, -7630, -12604, -7657, -12619, -7685, -12636, -7705, -12667, -7725, -12717, -7738,
                -12705, -7653, -12687, -7640, -12675, -7606, -13042, -7675, -13119, -7692], FLAT),  # the deck, with the upper bend of the ramp
        (11.8, [-12717, -7738, -12973, -7787, -13000, -7789, -13033, -7783, -13067, -7768, -13096, -7741, -13113, -7711, -13119, -7692, -13042, -7675, -13022, -7700, -12989, -7708, -12930, -7696, -12705, -7653], PART),  # the ramp; between it and the deck it is open
    ]),
    ((-16142, -8126), 10, [
        (18.7, [-16109, -7770, -15968, -7767, -15964, -7956, -16108, -7956, -16101, -7917, -16102, -7903], FLAT),  # north end
        (4.1, [-16168, -7781, -16108, -7778, -16102, -7903, -16161, -7906], PART),  # the low link to Amerikahuset
        (13.7, [-16108, -7956, -15964, -7956, -15961, -8210, -16150, -8210], PART),  # the terrace
        (18.7, [-16150, -8210, -15961, -8210, -15959, -8366, -16170, -8330], PART),  # south end
    ]),
]
