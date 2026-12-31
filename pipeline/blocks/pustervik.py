"""The offices between Pusterviksgatan and Norra Allégatan, cut by the city's aerial photo of 2025 and the roofs in its base map (CC0) (T47).
The form is that of BLOCKS in split_blocks.py. docs/reference/pustervik.md."""
BLOCKS = [
    # On Pusterviksgatan: four floors to the street, the fifth set back behind a terrace.
    ((-7097, -7013), 12, [
        (13.7, [-7097,-7013,-6624,-7176,-6634,-7207,-7107,-7044], {"ro": "flat", "e": 1}),  # the terrace, -687,711
        (16.4, [-7107,-7044,-6634,-7207,-6669,-7314,-6740,-7290,-6756,-7334,-6829,-7308,-6820,-7284,-7036,-7209,-7043,-7234,-7117,-7212,-7102,-7165,-7145,-7152], {"e": 1}),  # -689,719
    ]),
    # The yard behind it: three wings with light between them, a deck in the east. How high they stand is a guess from their shadows.
    ((-7036, -7209), 13, [
        (7.5, [-7085,-7221,-7043,-7234,-7036,-7209,-7012,-7218,-7062,-7430,-7145,-7410], {"ro": "flat", "e": 1}),  # the west wing, -708,732
        (7.5, [-6975,-7230,-6918,-7250,-6932,-7304,-6985,-7288], {"e": 1}),  # the neck to the middle one, -695,727
        (7.5, [-7004,-7284,-6985,-7288,-6932,-7304,-6903,-7313,-6944,-7449,-7042,-7430], {"e": 1}),  # the middle wing, -697,737
        (7.5, [-6876,-7265,-6829,-7281,-6820,-7284,-6829,-7308,-6756,-7334,-6740,-7290,-6669,-7314,-6695,-7422,-6824,-7404,-6848,-7462,-6924,-7449], {"ro": "flat", "e": 1}),  # the east wing and its deck, -680,736
    ]),
]
