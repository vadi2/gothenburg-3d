#!/usr/bin/env python3
"""Where the photographed people have hair: public/models/people/hair.webp, white on hair, for src/features/people/scanned.js to dye.

One tile per head, in the order of HEADS, five in a row; a tile covers the picture of the head (right third, upper half of the texture).
Hue cannot tell ears, throats and brows from hair, so the outlines are drawn by hand: LINE runs along the hairline from left to right, hair is
above it; LOCKS is what lies loose in the lower part. OpenCV's GrabCut then moves the hairline to the edge in the picture.

    pip install pillow numpy opencv-python-headless
    python3 pipeline/hair_masks.py [--look sheet.png]
"""
import io, json, struct, sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SIZE, TILE, ROW = 380, 128, 5  # the outlines are in a square of 380
# name: (hairline, locks, boxes with clips and ribbons)
HEADS = {
    'female_01': ([(0,180),(75,165),(82,118),(112,118),(122,80),(150,55),(190,45),(230,55),(255,80),(268,118),(298,118),(305,165),(380,180)], [(178,380),(180,340),(222,288),(300,280),(320,245),(350,235),(380,235),(380,380)], []),
    'female_04': ([(0,165),(60,150),(75,100),(105,100),(125,60),(160,45),(190,40),(225,45),(260,60),(275,100),(305,100),(320,150),(380,165)], [(250,380),(252,310),(290,260),(350,235),(380,245),(380,380)], []),
    'female_05': ([(0,215),(60,215),(145,205),(100,160),(98,140),(115,115),(120,90),(130,60),(190,45),(235,55),(250,90),(270,150),(265,200),(320,215),(380,210)], [], []),
    'female_07': ([(0,190),(60,185),(78,155),(80,115),(108,115),(112,85),(140,65),(200,42),(245,50),(262,90),(270,115),(302,118),(305,150),(320,185),(380,190)], [(180,380),(183,320),(230,297),(300,290),(305,250),(340,232),(380,240),(380,380)], []),
    'female_09': ([(0,185),(70,165),(78,115),(110,115),(118,80),(135,60),(190,45),(245,60),(262,90),(275,115),(302,118),(310,165),(380,185)], [(190,380),(195,330),(240,285),(290,270),(380,270),(380,380)], []),
    'female_11': ([(0,165),(65,160),(80,112),(108,112),(118,80),(140,50),(190,40),(240,50),(262,85),(275,112),(302,112),(315,160),(380,165)], [(62,310),(62,252),(100,252),(150,300),(210,312),(235,310),(260,270),(290,250),(380,250),(380,380),(125,380),(120,340),(90,325)], [(0,0,50,38),(150,0,230,38),(330,0,380,38)]),
    'female_13': ([(0,190),(60,185),(80,150),(85,122),(105,120),(120,118),(130,85),(165,50),(190,38),(215,40),(240,70),(250,110),(275,112),(298,125),(300,155),(330,180),(380,190)], [(235,380),(235,320),(265,265),(370,250),(380,250),(380,380)], []),
    'female_14': ([(0,175),(70,185),(95,160),(115,110),(135,60),(160,45),(200,40),(240,50),(270,90),(295,125),(305,175),(380,175)], [(212,380),(285,308),(380,295),(380,380)], []),
    'female_15': ([(0,190),(70,180),(78,118),(110,118),(122,85),(140,55),(190,45),(240,55),(260,85),(270,115),(295,120),(305,170),(380,190)], [(38,242),(100,242),(150,300),(185,310),(215,300),(255,240),(380,228),(380,380),(118,380),(125,345),(92,318),(48,308)], []),
    'female_17': ([(0,165),(70,155),(80,115),(112,115),(122,80),(145,50),(190,40),(240,50),(262,85),(275,115),(300,115),(308,160),(380,165)], [(188,380),(188,310),(230,292),(270,310),(290,290),(290,250),(330,235),(380,240),(380,380)], []),
    'business_female_02': ([(0,195),(70,195),(80,150),(85,115),(105,112),(120,75),(150,55),(200,50),(240,60),(262,100),(275,120),(300,125),(302,160),(315,195),(380,195)], [(40,246),(100,258),(165,308),(215,303),(240,285),(310,240),(340,230),(380,232),(380,380),(120,380),(127,345),(88,322),(50,318)], []),
    'male_02': ([(0,190),(70,185),(78,120),(108,120),(122,80),(135,55),(190,48),(240,55),(258,85),(268,118),(298,120),(305,185),(380,195)], [], []),
    'male_06': ([(0,185),(50,175),(78,155),(82,115),(112,115),(122,80),(140,50),(190,42),(240,50),(262,85),(270,115),(298,118),(310,155),(340,185),(380,185)], [], []),
    'male_07': ([(0,160),(65,145),(75,112),(108,112),(115,80),(130,55),(190,45),(245,55),(262,85),(270,112),(302,112),(315,145),(380,160)], [], []),
    'male_08': ([(0,175),(70,160),(80,115),(112,118),(118,60),(190,50),(260,60),(270,118),(300,115),(310,160),(380,175)], [], []),
    'male_11': ([(0,160),(70,150),(80,118),(110,115),(125,75),(130,45),(190,40),(245,45),(255,80),(272,115),(298,118),(305,150),(380,160)], [], []),
    'male_20': ([(0,165),(60,185),(75,165),(78,115),(108,115),(122,80),(135,50),(190,45),(240,50),(258,80),(270,115),(300,118),(310,170),(380,185)], [], []),
    'female_child_01': ([(0,165),(70,150),(78,118),(108,118),(122,90),(150,55),(190,45),(235,55),(260,90),(272,118),(300,118),(308,150),(380,165)], [(195,352),(222,290),(290,242),(350,232),(380,235),(380,345),(340,364),(322,318),(290,315),(272,352)], [(0,60,25,100),(355,60,380,100)]),
    'male_child_01': ([(0,185),(60,180),(75,155),(78,118),(108,118),(122,90),(135,65),(190,70),(250,65),(262,95),(272,118),(300,118),(312,155),(330,185),(380,185)], [], []),
}


def head(name):
    """The picture of a head, and the colour that people.json gives its hair."""
    b = (ROOT / f'public/cinematic/people/{name}.glb').read_bytes()
    n = struct.unpack('<I', b[12:16])[0]
    j, at = json.loads(b[20:20 + n]), 28 + n
    t = j['textures'][j['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']]
    v = j['bufferViews'][j['images'][t.get('source', t.get('extensions', {}).get('EXT_texture_webp', {}).get('source'))]['bufferView']]
    im = Image.open(io.BytesIO(b[at + v.get('byteOffset', 0):][:v['byteLength']])).convert('RGB')
    return np.array(im.crop((im.width * 2 // 3, 0, im.width, im.height // 2)).resize((SIZE, SIZE), Image.LANCZOS))


def mask(im, line, locks, boxes):
    above = np.zeros((SIZE, SIZE), np.uint8)
    cv2.fillPoly(above, [np.array([(0, 0), *line, (SIZE, 0)], np.int32)], 1)
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15))
    inner, outer = cv2.erode(above, k, borderValue=1), cv2.dilate(above, k)
    cut = np.where(inner == 1, cv2.GC_FGD, np.where(outer == 0, cv2.GC_BGD, np.where(above == 1, cv2.GC_PR_FGD, cv2.GC_PR_BGD))).astype(np.uint8)
    cut[230:] = cv2.GC_BGD
    cv2.grabCut(im[:, :, ::-1].copy(), cut, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK)
    out = np.isin(cut, (cv2.GC_FGD, cv2.GC_PR_FGD)).astype(np.uint8)
    out = cv2.morphologyEx(cv2.morphologyEx(out, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    if locks:
        cv2.fillPoly(out, [np.array(locks, np.int32)], 1)
    for x0, y0, x1, y1 in boxes:
        out[y0:y1, x0:x1] = 0
    r, g, b = im.astype(int).transpose(2, 0, 1)
    ribbon = ((g > r + 12) | ((b > g + 4) & (r > 120))).astype(np.uint8)  # green, and pink
    out[cv2.dilate(ribbon, np.ones((5, 5), np.uint8)) * (np.arange(SIZE)[:, None] > 230) == 1] = 0
    return out


def main():
    sheet = Image.new('L', (ROW * TILE, -(-len(HEADS) // ROW) * TILE))
    look = Image.new('RGB', (ROW * SIZE, -(-len(HEADS) // ROW) * SIZE))
    given = {p['name']: p['hair'] for p in json.loads((ROOT / 'public/cinematic/people/people.json').read_text())['people']}
    light = lambda c: float(np.dot((np.asarray(c) / 255.0) ** 2.2, (0.2126, 0.7152, 0.0722)))
    for i, (name, how) in enumerate(HEADS.items()):
        im = head(name)
        m = mask(im, *how)
        x, y = i % ROW, i // ROW
        sheet.paste(Image.fromarray(m * 255).resize((TILE, TILE), Image.BOX), (x * TILE, y * TILE))
        red = np.where(m[:, :, None] == 1, im * 0.5 + np.array([127, 0, 0]), im).astype(np.uint8)
        look.paste(Image.fromarray(red), (x * SIZE, y * SIZE))
        hair = np.median(im[(m == 1) & (im.sum(2) > 24)], 0)
        print(i + 1, name, '#%02x%02x%02x' % tuple(int(c) for c in hair), 'light against people.json: %.1f' % (light(hair) / light([int(given[name][k:k + 2], 16) for k in (1, 3, 5)])))
    out = ROOT / 'public/models/people/hair.webp'
    sheet.save(out, quality=80, method=6)
    print(out.stat().st_size, 'bytes')
    if '--look' in sys.argv:
        look.save(sys.argv[sys.argv.index('--look') + 1])


if __name__ == '__main__':
    main()
