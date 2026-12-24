#!/usr/bin/env python3
"""Puts the shots of the film together, with sound: film-join.py <folder with frames-<shot>...> <out.mp4> [frames per second]

The shots follow each other in the order of their names. Between two places the picture dissolves, between two shots of one place it cuts.
"""
import subprocess, sys, tempfile
from pathlib import Path

src, out, fps = Path(sys.argv[1]), sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 24
place = lambda shot: 'ship' if 'ship' in shot else 'canal' if 'canal' in shot else 'roofs' if 'roofs' in shot else 'gota' if 'gota' in shot else 'snow' if 'snow' in shot else 'haga' if 'haga' in shot else 'fog' if 'fog' in shot else 'mist' if 'mist' in shot else 'harbour' if shot[0] in '01' else 'avenyn'
shots = {}
for d in sorted(src.glob('frames-*')):
    shots.setdefault(d.name[7:].removesuffix('-a').removesuffix('-b').removesuffix('-c'), []).append(d)
def level(pieces, folder):
    """Pieces of one shot made with exposures of their own: where one begins, its tones are matched to the picture before it, and the change fades over the piece."""
    import numpy as np
    from PIL import Image
    read = lambda f: np.asarray(Image.open(f).convert('RGB')); done = []
    for files in pieces:
        curve = None
        if done:
            a, b = read(done[-1]), read(files[0]); curve = np.zeros((3, 256)); steps = np.arange(256)
            for c in range(3):
                share = lambda im: np.cumsum(np.bincount(im[..., c].ravel(), minlength=256)) / im[..., c].size
                m = np.interp(share(b), share(a), steps); w = np.bincount(b[..., c].ravel(), minlength=256) + 1.0; fit = np.polyfit(steps, m - steps, 3, w=np.sqrt(w)); curve[c] = np.polyval(fit, steps)
            if np.abs(curve).mean() < 0.4: curve = None
            else: print(f'  {files[0].parent.name}: exposure matched, {np.abs(curve).mean():.1f} of 255')
        for i, f in enumerate(files):
            if curve is not None:
                k = 1 - i / len(files); k = k * k * (3 - 2 * k); im = read(f); new = np.stack([(np.arange(256) + curve[c] * k)[im[..., c]] for c in range(3)], -1)
                f = folder / f.name; Image.fromarray(np.clip(new + np.random.default_rng(i).random(new.shape), 0, 255).astype('uint8')).save(f, compress_level=1)
            done.append(f)
    return done
def title(text, size, path):
    """Wide capitals in the middle, white on nothing."""
    from PIL import Image, ImageDraw, ImageFont
    w, h = size; big = 4; font = ImageFont.truetype('LiberationSans-Regular.ttf', int(h * .062 * big)); gap = h * .062 * big * .62
    step = [font.getlength(c) + gap for c in text]; im = Image.new('L', (w * big, h * big)); d = ImageDraw.Draw(im); x = (w * big - sum(step) + gap) / 2
    for c, s in zip(text, step): d.text((x, h * big * .5), c, 255, font, anchor='ls'); x += s
    im = im.resize(size, Image.LANCZOS); Image.merge('LA', (Image.new('L', size, 255), im)).convert('RGBA').save(path)

with tempfile.TemporaryDirectory() as tmp:
    tmp = Path(tmp); inputs, chain, length, last, seconds = [], [], 0.0, '', {}
    for k, (name, dirs) in enumerate(sorted(shots.items())):
        (tmp / (name + '-level')).mkdir(); frames = level([p for p in (sorted(d.glob('*.png')) for d in dirs) if p], tmp / (name + '-level')); numbers = [int(f.stem) for f in frames]
        if numbers != list(range(numbers[0], numbers[0] + len(numbers))): sys.exit(f'{name}: frames are missing')
        (tmp / name).mkdir()
        for i, f in enumerate(frames): (tmp / name / f'{i:05d}.png').symlink_to(f.resolve())
        inputs += ['-framerate', str(fps), '-i', str(tmp / name / '%05d.png')]; long = len(frames) / fps; print(f'{name}: {len(frames)} frames')
        if not k: chain.append('[0:v]settb=1/%d,format=yuv420p[v0]' % fps); length = long
        else:
            soft = 1.0 if place(name) != last else 0
            chain.append(f'[{k}:v]settb=1/{fps},format=yuv420p[s{k}]')
            chain.append(f'[v{k-1}][s{k}]xfade=transition=fade:duration={soft}:offset={length - soft:.4f}[v{k}]' if soft else f'[v{k-1}][s{k}]concat=n=2:v=1,settb=1/{fps}[v{k}]'); length += long - soft; long -= soft
        last = place(name); sounds = {'fog': 'haga', 'canal': 'haga', 'roofs': 'haga', 'gota': 'haga', 'snow': 'haga', 'mist': 'harbour', 'ship': 'end'}.get(last, last); seconds[sounds] = seconds.get(sounds, 0) + long  # fog, canal, snow, roofs and gota sound like Haga; the ship ends the film with the harbour
    n = len(shots); from PIL import Image; title('GÖTEBORG', Image.open(next((tmp / min(shots)).glob('*.png'))).size, tmp / 'title.png')
    chain.append(f'[{n + 1}:v]format=rgba,fade=t=in:st=2:d=1.6:alpha=1,fade=t=out:st=6:d=1.6:alpha=1[title]'); chain.append(f'[v{n-1}][title]overlay=eof_action=pass:format=auto,format=yuv420p[t]')
    chain.append(f'[t]fade=t=in:d=1.2,fade=t=out:st={length - 2:.3f}:d=2[v]')
    sound = tmp / 'sound.wav'; subprocess.run([sys.executable, str(Path(__file__).with_name('film-sound.py')), str(sound)] + [f"{seconds.get(p, 0):.3f}" for p in ('harbour', 'avenyn', 'haga', 'end')], check=True)
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *inputs, '-i', str(sound), '-loop', '1', '-framerate', str(fps), '-t', '8', '-i', str(tmp / 'title.png'), '-filter_complex', ';'.join(chain), '-map', '[v]', '-map', f'{n}:a', '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p',
                    '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-shortest', out], check=True)
    print(f'{out}: {length:.1f} s')
