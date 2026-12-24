#!/usr/bin/env python3
"""Fetches rendered frames from runs of the workflow "Film", for film-join.py: film-frames.py <cut.json> <folder>

Every entry of the list: shot, run (its number), parts, and if only a piece is wanted, the first and last frame.
"""
import json, os, subprocess, sys, zipfile
from pathlib import Path

cut, out = json.loads(Path(sys.argv[1]).read_text()), Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
repo = os.environ['GITHUB_REPOSITORY']; found = {}
for shot in cut:
    run = shot['run']
    if run not in found:
        found[run] = {a['name']: a['id'] for a in json.loads(subprocess.check_output(['gh', 'api', f'repos/{repo}/actions/runs/{run}/artifacts?per_page=100']))['artifacts'] if not a['expired']}
    kept = 0
    for part in shot['parts']:
        name = f"frames-{shot['shot']}-{part}"; pack = out / 'part.zip'
        if name not in found[run]: sys.exit(f'run {run} has no {name}')
        with pack.open('wb') as f: subprocess.run(['gh', 'api', f'repos/{repo}/actions/artifacts/{found[run][name]}/zip'], stdout=f, check=True)
        (out / name).mkdir()
        with zipfile.ZipFile(pack) as z:
            for n in z.namelist():
                stem = Path(n).stem
                if stem.isdigit() and shot.get('first', 0) <= int(stem) <= shot.get('last', 10 ** 6): (out / name / Path(n).name).write_bytes(z.read(n)); kept += 1
        pack.unlink()
        if not any((out / name).iterdir()): (out / name).rmdir()
    print(f"{shot['shot']}: {kept} frames", flush=True)
