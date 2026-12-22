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
```

## Rebuild the data
```bash
pip install pyarrow shapely numpy
python3 -I pipeline/extract_overture.py data-raw
python3 -I pipeline/build_city.py data-raw public/data
```

Controls — fly: WASD/QE/wheel, click a street to land. Ride: W/S, A/D, Shift sprint, R reset to street, F fly.

Data © Overture Maps Foundation and OpenStreetMap contributors (ODbL). See `public/credits.html`.
