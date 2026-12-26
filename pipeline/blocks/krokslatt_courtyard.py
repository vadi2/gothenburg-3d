"""The white flats round a courtyard between Mölndalsvägen and the villas, a closed ring of one height on the map: a U with its back to the villas and a slab along the road.
Outlines and eaves from the city's base map (docs/reference/krokslatt-roofs.md), the steps between the parts and the middle heights from its aerial photo of 2025."""
BLOCKS = [
    ((19157, -24617), 4, [
        (13.1, [18757,-24744,18996,-24657,19034,-24762,18921,-24803,18795,-24849], {"e": 1}),  # the northern wing, eaves at 16.4 m above the sea
        (15.9, [18795,-24849,18921,-24803,19060,-25182,18934,-25228], {"e": 1}),  # the western one, a floor higher: a guess between its neighbours
        (18.5, [18934,-25228,19060,-25182,19174,-25141,19212,-25246,18972,-25334], {"e": 1}),  # the southern one, 21.8 m
        (15.8, [19047,-24638,19173,-24592,19207,-24686,19081,-24732], {"e": 1}),  # along the road from the north: 19.0 m,
        (18.6, [19081,-24732,19207,-24686,19277,-24879,19151,-24925], {"e": 1}),  # a floor more, a guess,
        (21.4, [19151,-24925,19277,-24879,19388,-25182,19262,-25228], {"e": 1}),  # 24.6 m
    ]),
]
