# The old hospital for lung diseases of 1911 to 1913 in Torpa and the office with the glass pyramid at Torpavallsgatan (T67), docs/reference/vastra-torpa.md. The eaves and
# most seams are the city's base map; where one roof runs into the next is read off the photo of 2025, to about a metre.
O, U, V = (3982.2, 683.1), (0.924, 0.381), (-0.381, 0.924)  # the hospital's south-western corner, along its south wall and across it


def part(*uv):
    return [round((O[k] + u * U[k] + v * V[k]) * 10) for u, v in uv for k in (0, 1)]


HOSPITAL = [
    (10.6, part((17.5, 0), (17.5, 19.9), (-0.1, 19.8), (0, 0))),  # the western head
    (3.6, part((46.7, 0), (46.7, 3.5), (17.5, 3.5), (17.5, 0))),  # its terrace
    (10.6, part((46.7, 3.5), (46.7, 17.1), (17.5, 17.1), (17.5, 3.5))),  # the long wing; the base map has two low strips in front of its north side, which its roof does not cover
    (12.6, part((68.9, 0), (68.9, 19.1), (46.7, 19.1), (46.7, 0))),  # the head in the middle, higher in the south than in the north
    (3.6, part((75.2, 0), (75.2, 3.9), (68.9, 3.9), (68.9, 0))),  # a small terrace
    (10.6, part((75.2, 3.9), (75.2, 19.1), (68.9, 19.1), (68.9, 3.9))),  # the link
    (10.6, part((86.4, 0), (86.4, 5.6), (87.6, 19.5), (89, 22.5), (89, 32.7), (72.3, 32.7), (72.3, 19.1), (75.2, 19.1), (75.2, 0))),  # the eastern wing
    (7.8, part((103.3, 5.6), (103.3, 15.7), (87.3, 15.7), (86.4, 5.6))),  # the low houses behind it
    (6.9, part((97.8, 15.7), (97.8, 22.5), (89, 22.5), (87.6, 19.5), (87.3, 15.7))),
]

BLOCKS = [
    ((40145, 7171), 16, HOSPITAL),
    ((40190, 19027), 31, [
        (3.1, [39803, 19204, 39759, 19316, 39741, 19310, 39738, 19318, 39674, 19293, 39677, 19283, 39607, 19255, 39684, 19066, 39835, 19127]),  # the pavilion at the street
        (6.1, [39952, 19394, 39947, 19408, 39880, 19381, 39885, 19366, 39829, 19343, 39874, 19231, 39993, 18945, 40173, 19006, 40009, 19415]),  # the northern wing
        (6.4, [39874, 19231, 39803, 19204, 39835, 19127, 39684, 19066, 39635, 19046, 39718, 18833, 39781, 18859, 39783, 18851, 39921, 18840, 39937, 18864, 39962, 18847, 39977, 18870, 39951, 18888, 39993, 18945]),  # the middle under the pyramid
        (6.0, [39783, 18851, 39770, 18846, 39805, 18759, 40013, 18620, 40016, 18606, 40069, 18618, 40067, 18630, 40295, 18967, 40190, 19027, 40173, 19006, 40046, 18888, 40061, 18853, 40015, 18784, 40005, 18783, 39921, 18840]),  # two wings round the court
        (4.5, [40019, 18878, 40046, 18888, 40173, 19006, 39993, 18945]),  # glass between them
        (6.0, [40369, 18997, 40312, 19142, 40167, 19084, 40190, 19027, 40295, 18967]),  # the head in the east
    ]),
]
