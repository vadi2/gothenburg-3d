"""Four villas of Grimmered made of parts, which the map draws as one house or without a low part, and one with a corner cut wrong (T70). The form is that of BLOCKS in split_blocks.py.
Read off the city's aerial photo of 2025; the heights of the low parts are guesses."""
FLAT = {"rs": "flat", "ro": None, "g": None, "e": None}
BLOCKS = [
    # Tiles only over the middle; the parts in the north and west have pale flat roofs.
    ((-40823, -44284), 12, [
        (3.5, [-40833,-44306,-40799,-44377,-40722,-44343,-40754,-44271,-40773,-44279,-40817,-44299], {"g": None}),
        (3, [-40823,-44284,-40817,-44299,-40773,-44279,-40780,-44263], FLAT),
        (3.2, [-40829,-44317,-40861,-44332,-40829,-44404,-40794,-44388,-40799,-44377], FLAT),
    ]),
    # A lower part along the west side and one in the south, neither of them on the map.
    ((-40689, -41337), 4, [
        (4, [-40697,-41415,-40689,-41337,-40774,-41328,-40783,-41406], {"g": None}),
        (2.7, [-40774,-41328,-40783,-41406,-40818,-41402,-40809,-41324], FLAT),
        (2.4, [-40752,-41409,-40755,-41442,-40700,-41448,-40697,-41415], FLAT),
    ]),
    # A flat part before the north end.
    ((-35907, -41942), 4, [
        (4.1, [-36007,-41933,-36022,-42104,-35923,-42113,-35907,-41942], {}),
        (2.8, [-36007,-41933,-35937,-41939,-35934,-41909,-36004,-41903], FLAT),
    ]),
    # A white flat roof along the south end and into the corner.
    ((-40115, -38067), 6, [
        (3, [-40283,-38062,-40286,-38153,-40206,-38156,-40207,-38200,-40119,-38203,-40115,-38067], {}),
        (2.6, [-40206,-38156,-40207,-38200,-40119,-38203,-40120,-38229,-40230,-38225,-40228,-38155], FLAT),
    ]),
    # Not a part: only the northeast corner is cut off, not the whole north side.
    ((-34837, -39098), 4, [
        (6.6, [-34837,-39087,-34837,-39153,-34951,-39153,-34947,-39009,-34895,-39010], {}),
    ]),
]
