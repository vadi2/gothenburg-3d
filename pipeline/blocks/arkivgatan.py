"""The cinema house of 1936 by Götaplatsen and the long house behind it on Arkivgatan: docs/reference/arkivgatan.md.
The map gave the low part before the cinema house a wedge of the tall one; in the city's base map (Baskarta, CC0) the tall front is straight and the low part a strip 4 m deep.
The long house is cut where its yellow end begins on the city's aerial photo of 2025. The form is that of BLOCKS in split_blocks.py."""
E = {"e": 1, "ro": "pitched"}
BLOCKS = [
    ((6925, -10860), 17, [(17.5, [6907,-10736,6923,-10757,7128,-11035,7140,-11051,6899,-11237,6843,-11164,6961,-11074,6849,-10927,6746,-11006,6676,-10914], E)]),
    ((6920, -10754), 17, [(4.1, [6923,-10757,6954,-10734,7158,-11012,7128,-11035], E)]),
    ((6843, -11164), 21, [
        (15.0, [6804,-11310,6445,-11586,6360,-11476,6343,-11473,6333,-11458,6333,-11440,6275,-11365,6399,-11271,6491,-11392,6492,-11381,6504,-11371,6499,-11364,6500,-11348,6615,-11259,6608,-11251,6639,-11226,6647,-11236,6710,-11186,6733,-11218], E),
        (15.0, [6843,-11164,6899,-11237,6804,-11310,6733,-11218,6825,-11149], E),
    ]),
]
