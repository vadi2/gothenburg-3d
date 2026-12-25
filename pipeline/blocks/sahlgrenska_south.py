"""Houses in the south of Sahlgrenska that the map draws as one outline though their roofs differ, cut along the roof outlines of the city's base map (CC0)
where it has them and by eye from the city's aerial photo of 2025 where it says so, docs/reference/sahlgrenska-life.md. The form of the list is told in ../split_blocks.py."""

BLOCKS = [
    # Three wings under copper, the southern one a storey higher, round a flat grey house with a darker upper floor; by eye but for the outer walls
    ((-2105, -27683), 31, [
        (6.5, [-1962,-27657,-1669,-27275,-1631,-27304,-1666,-27351,-1618,-27388,-1629,-27402,-1589,-27432,-1600,-27447,-1845,-27778,-1949,-27773,-1978,-27722]),  # north-east wing
        (6.5, [-1845,-27778,-1636,-27939,-1421,-28101,-1457,-28150,-1440,-28164,-1500,-28243,-1820,-28001,-1804,-27915,-1949,-27773]),  # south-east wing
        (6.1, [-1804,-27915,-1820,-28001,-1876,-28078,-2190,-27841,-2093,-27707,-2051,-27728,-2138,-27850,-1890,-28033]),  # the low rim of the house by the street, on three sides of its hall
        (9.5, [-2051,-27728,-1949,-27773,-1804,-27915,-1890,-28033,-2138,-27850]),  # that hall
        (3.4, [-1600,-27447,-1555,-27481,-1520,-27695,-1642,-27611,-1756,-27754,-1634,-27843,-1645,-27858,-1601,-27892,-1636,-27939,-1845,-27778]),  # flat
        (6.6, [-1520,-27695,-1642,-27611,-1756,-27754,-1634,-27843]),  # its upper floor
        (6.4, [-1962,-27657,-1981,-27642,-1996,-27663,-2033,-27612,-2044,-27609,-2056,-27613,-2073,-27642,-2089,-27656,-2088,-27665,-2099,-27681,-2105,-27683,-2093,-27707,-2051,-27728,-1949,-27773,-1978,-27722]),  # round entrance
    ]),
]
