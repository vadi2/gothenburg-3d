"""Sjumilaskolan in Norra Biskopsgården (-4462, -2096), T59: three outlines on the map, each of several parts with a height and a roof of its own on the city's aerial photo of 2025.
Their corners are read off that photo, moved with the edges of the roof to the outline; the heights are guesses from the shadows and from the number of floors in photos of the school,
docs/reference/biskopsgarden-photos.md. "mh": what hangs over the street and the arcade begins so high, in dm. The form is that of BLOCKS in split_blocks.py."""

BLOCKS = [
    ((-44771, 20207), 22, [
        (7.3, [-44430, 21715, -44246, 21686, -44403, 20670, -44592, 20699], {"e": 1}),  # the long wing east of the school street
        (8.8, [-44592, 20699, -44403, 20670, -44411, 20619, -44600, 20648], {"e": 1}),  # its higher southern end
        (4.8, [-44668, 20877, -44566, 20861, -44555, 20934, -44659, 20950], {"e": 1, "mh": 20}),  # the bridge over the street
        (4.3, [-44736, 21053, -44645, 21038, -44659, 20950, -44668, 20877, -44760, 20891], {"e": 1}),  # the long wing west of it, north of the arcade
        (4.9, [-44760, 20891, -44668, 20877, -44696, 20694, -44787, 20708], {"e": 1, "mh": 16}),  # over the arcade
        (2.2, [-44760, 20891, -44692, 20881, -44720, 20698, -44787, 20708], {"e": 1}),  # the ground floor behind the arcade
        (4.3, [-44787, 20708, -44696, 20694, -44771, 20207, -44860, 20221], {"e": 1}),  # south of the arcade
        (4.0, [-44969, 20997, -44750, 20963, -44781, 20748, -45002, 20782], {"e": 1}),  # the flat part with skylights
        (5.1, [-44899, 20766, -44781, 20748, -44800, 20627, -44918, 20645], {"e": 1}),  # the lower vault
        (6.0, [-44943, 20649, -44800, 20627, -44830, 20421, -44975, 20443], {"e": 1}),  # the canteen
        (4.1, [-44906, 20432, -44830, 20420, -44854, 20263, -44930, 20275], {"e": 1}),  # the flat part south of it
    ]),
    ((-44684, 21345), 8, [
        (4.4, [-44791, 21384, -44736, 21770, -44619, 21753, -44680, 21368], {"e": 1}),  # the northern house, its wide part
        (4.2, [-44598, 21332, -44520, 21826, -44606, 21839, -44684, 21345], {"e": 1}),  # and the narrow one
    ]),
    ((-43819, 21210), 10, [
        (5.8, [-44257, 21282, -44309, 20998, -43863, 20929, -43819, 21210], {"e": 1}),  # the sports hall of 2010
        (3.3, [-44253, 20991, -44267, 20886, -44235, 20846, -44261, 20706, -44165, 20691, -44121, 20970], {"e": 1}),  # the low part west of the old halls
        (5.3, [-44129, 20912, -44014, 20895, -44051, 20663, -44166, 20680], {"e": 1}),  # the western hall of 1964
        (6.4, [-43988, 20881, -43874, 20864, -43909, 20642, -44024, 20659], {"e": 1}),  # the eastern one
        (2.9, [-44121, 20970, -43863, 20929, -43874, 20864, -43988, 20881, -44024, 20659, -44051, 20663, -44014, 20895, -44129, 20912], {"e": 1}),  # what joins them
    ]),
]
