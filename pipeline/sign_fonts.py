"""Typefaces for the shop signs: ten families from npm (@fontsource, all SIL Open Font License 1.1), cut down to the letters a Swedish sign needs.

    pip install fonttools brotli
    python3 -I pipeline/sign_fonts.py <folder with the unpacked @fontsource packages, one folder each> public/fonts/signs

Inside, each file is called "Shop Sign" and a number: the licence reserves most of the original names for the unchanged fonts.
"""
import sys
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont

FACES = {'lobster': ('lobster-two', 700), 'oswald': ('oswald', 600), 'playfair': ('playfair-display', 700), 'josefin': ('josefin-sans', 600), 'abril': ('abril-fatface', 400),
         'rokkitt': ('rokkitt', 700), 'cinzel': ('cinzel', 700), 'montserrat': ('montserrat', 600), 'berkshire': ('berkshire-swash', 400), 'limelight': ('limelight', 400)}
LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖÉabcdefghijklmnopqrstuvwxyzåäöé0123456789 &.,:-–!?+/'

source, out = map(Path, sys.argv[1:3])
out.mkdir(parents=True, exist_ok=True)
for n, (key, (package, weight)) in enumerate(FACES.items(), 1):
    font = TTFont(source / package / 'package/files' / f'{package}-latin-{weight}-normal.woff2')
    missing = [c for c in LETTERS if ord(c) not in font.getBestCmap()]
    if missing:
        sys.exit(f'{package}: no {"".join(missing)}')
    options = subset.Options(layout_features=['kern', 'liga', 'mark'], name_IDs=[0, 1, 2, 4, 6, 13, 14], hinting=False, flavor='woff2')
    cut = subset.Subsetter(options)
    cut.populate(text=LETTERS)
    cut.subset(font)
    for i, text in ((1, f'Shop Sign {n}'), (4, f'Shop Sign {n}'), (6, f'ShopSign-{n}')):
        font['name'].setName(text, i, 3, 1, 0x409)
    font.flavor = 'woff2'
    font.save(out / f'{key}.woff2')
    print(key, (out / f'{key}.woff2').stat().st_size)
