#!/usr/bin/env python3
"""Puts the shots of the film together, with sound: film-join.py <folder with frames-<shot>...> <out.mp4> [frames per second]

The shots follow each other in the order of their names. Between two places the picture dissolves, between two shots of one place it cuts.
"""
import subprocess, sys, tempfile
from pathlib import Path

src, out, fps = Path(sys.argv[1]), sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 24
place = lambda shot: 'haga' if 'haga' in shot else 'harbour' if shot[0] in '01' else 'avenyn'
shots = {}
for d in sorted(src.glob('frames-*')):
    shots.setdefault(d.name[7:].removesuffix('-a').removesuffix('-b'), []).append(d)
with tempfile.TemporaryDirectory() as tmp:
    tmp = Path(tmp); inputs, chain, length, last, seconds = [], [], 0.0, '', {}
    for k, (name, dirs) in enumerate(sorted(shots.items())):
        frames = sorted({f.name: f for d in dirs for f in d.glob('*.png')}.values(), key=lambda f: f.name); numbers = [int(f.stem) for f in frames]
        if numbers != list(range(numbers[0], numbers[0] + len(numbers))): sys.exit(f'{name}: frames are missing')
        (tmp / name).mkdir()
        for i, f in enumerate(frames): (tmp / name / f'{i:05d}.png').symlink_to(f.resolve())
        inputs += ['-framerate', str(fps), '-i', str(tmp / name / '%05d.png')]; long = len(frames) / fps; print(f'{name}: {len(frames)} frames')
        if not k: chain.append('[0:v]settb=1/%d,format=yuv420p[v0]' % fps); length = long
        else:
            soft = 1.0 if place(name) != last else 0
            chain.append(f'[{k}:v]settb=1/{fps},format=yuv420p[s{k}]')
            chain.append(f'[v{k-1}][s{k}]xfade=transition=fade:duration={soft}:offset={length - soft:.4f}[v{k}]' if soft else f'[v{k-1}][s{k}]concat=n=2:v=1,settb=1/{fps}[v{k}]'); length += long - soft; long -= soft
        last = place(name); seconds[last] = seconds.get(last, 0) + long
    n = len(shots); chain.append(f'[v{n-1}]fade=t=in:d=1.2,fade=t=out:st={length - 2:.3f}:d=2[v]')
    sound = tmp / 'sound.wav'; subprocess.run([sys.executable, str(Path(__file__).with_name('film-sound.py')), str(sound)] + [f"{seconds.get(p, 0):.3f}" for p in ('harbour', 'avenyn', 'haga')], check=True)
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *inputs, '-i', str(sound), '-filter_complex', ';'.join(chain), '-map', '[v]', '-map', f'{n}:a', '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p',
                    '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-shortest', out], check=True)
    print(f'{out}: {length:.1f} s')
