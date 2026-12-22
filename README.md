# Cykla genom Göteborg — Gothenburg 3D

Fly over Gothenburg, click a street, land on a bike and ride anywhere. A browser game built with three.js
from open map data, by a swarm of parallel Claude agents (one tiny job each — see `TASKS.md`),
following the approach of the Manhattan "Ride a bike through New York" demo.

## Run
```bash
npm ci
npm run dev        # http://localhost:5173  (?ride&x=0&z=0 to start on the bike)
```

## Test
```bash
npm run build && npm run smoke    # headless boot + 4 s ride, screenshots in test-results/
node tests/city.mjs               # 200 landings and short rides all over the map, about 30 s
```

## Deploy
Every pull request is built and smoke-tested by `.github/workflows/ci.yml`; its screenshots are attached to the run
as the `smoke-screenshots` artifact. The city, bike-share and touch tests run beside it (add new ones to the `features`
job's list), and the "Load time against base" job's summary page shows what the change costs in loading and drawing. Every push to `main` is tested the same way, then published to GitHub Pages at
<https://vadi2.github.io/gothenburg-3d/>.

Pages has to be switched on once by a repository admin: **Settings → Pages → Build and deployment → Source:
GitHub Actions**. Until then the deploy job skips itself with a warning. After switching it on, re-run the latest
CI run on `main` (or push anything).

To build for a sub-path yourself: `BASE_PATH=/gothenburg-3d/ npm run build`.

## Rebuild the data
```bash
pip install pyarrow shapely numpy
python3 -I pipeline/extract_overture.py data-raw
python3 -I pipeline/build_city.py data-raw public/data
```

Controls — fly: WASD/QE/wheel, click a street to land. Ride: W/S, A/D, Shift sprint, R reset to street, F fly.

Data © Overture Maps Foundation and OpenStreetMap contributors (ODbL). See `public/credits.html`.
