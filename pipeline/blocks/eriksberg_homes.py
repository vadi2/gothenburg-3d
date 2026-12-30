"""Seven houses of flats at Eriksberg whose wings, bays and terraces lie lower than the rest, each one outline on the map (T48): docs/reference/eriksberg.md.
The shapes are the edges of the roofs in the city's base map (CC0), laid on the outlines of the map, which lie up to 2 m further east and south; how much lower the wings
of the four point houses are, one storey, is read off the shadows in its aerial photo of 2025 (CC0), and so is the height of the bays on the quay. The form of the list is told in ../split_blocks.py."""

FLAT, BAY = {"ro": "flat"}, {"ro": "flat", "e": 1, "rs": None, "rc": None}
BLOCKS = [
    # Four houses round a lawn: a square one under a pyramid and a wide wing to the east. The narrow wing to the west, which the map leaves out, is `westWing` in districts/eriksberg.js
    ((-26972, -4503), 6, [
        (20.2, [-27026,-4445,-27024,-4586,-27157,-4587,-27158,-4446]),  # -2709,-452
        (17.4, [-26973,-4444,-26972,-4503,-27025,-4504,-27026,-4445], FLAT),  # -2700,-447 wing to the east
    ]),
    ((-27058, -4899), 6, [
        (20.2, [-27108,-4835,-27107,-4973,-27248,-4975,-27250,-4837]),  # -2718,-490
        (17.4, [-27059,-4834,-27058,-4899,-27108,-4900,-27108,-4835], FLAT),  # -2708,-487
    ]),
    ((-27364, -4896), 6, [
        (20, [-27413,-4837,-27412,-4972,-27555,-4975,-27558,-4840]),  # -2748,-491
        (17.2, [-27365,-4836,-27364,-4896,-27413,-4897,-27413,-4837], FLAT),  # -2739,-487
    ]),
    ((-27283, -4493), 6, [
        (19.9, [-27333,-4441,-27331,-4580,-27474,-4583,-27478,-4445]),  # -2740,-451
        (17.1, [-27284,-4440,-27283,-4493,-27333,-4495,-27333,-4441], FLAT),  # -2731,-447
    ]),
    # The white house with two arms: between them terraces 9 m under its roof, and a low part with a garden on top
    ((-29652, -5523), 8, [
        (21.8, [-29692,-5508,-29698,-5527,-29759,-5504,-29912,-5444,-29946,-5530,-29920,-5540,-29940,-5592,-29946,-5589,-29956,-5615,-29974,-5609,-29983,-5628,-30127,-5671,-29978,-5268,-29606,-5406,-29652,-5523], FLAT),  # -2985,-540
        (12.5, [-29912,-5444,-29759,-5504,-29775,-5560,-29933,-5499], FLAT),  # -2984,-550 terraces
        (3.6, [-29933,-5499,-29775,-5560,-29787,-5570,-29983,-5628,-29974,-5609,-29956,-5615,-29946,-5589,-29940,-5592,-29920,-5540,-29946,-5530], FLAT),  # -2987,-558 low part
    ]),
    # Two long houses with their ends to the quay: a bay of glass on either side of the end, with a terrace on top, which the map leaves out
    ((-29506, -6456), 4, [
        (15.6, [-29613,-6500,-29788,-6077,-29682,-6033,-29506,-6456], {"e": 1, "rs": None, "rc": None}),  # -2965,-627
        (13, [-29482,-6440,-29518,-6354,-29544,-6365,-29508,-6450], BAY),  # -2951,-640
        (13, [-29615,-6495,-29651,-6409,-29677,-6419,-29641,-6505], BAY),  # -2965,-646
    ]),
    ((-29848, -6627), 4, [
        (15.6, [-29941,-6678,-30160,-6277,-30066,-6226,-29848,-6627], {"e": 1, "rs": None, "rc": None}),  # -3000,-645
        (13, [-29826,-6608,-29871,-6527,-29895,-6540,-29851,-6622], BAY),  # -2986,-658
        (13, [-29944,-6673,-29989,-6591,-30013,-6604,-29969,-6686], BAY),  # -2998,-664
    ]),
]
