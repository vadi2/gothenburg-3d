// Files that features ask for only when their turn comes, some after minutes on a slow machine, and then wait for. The line has long been idle by then: fetch them right behind the
// first layers instead, so that the browser has them. Nobody reads them here: who needs one asks for it as before, and gets it from the browser's own store.
// A file that is missing here only comes later, as before. tests/packed-layers.mjs says which of these no longer exists.
import { MATERIALS } from './material-table.js';

const AHEAD = {
  data: ['bare-rock.bin', 'bays.json', 'bedrock.json', 'canopy.bin', 'car-park-fill.json', 'cemetery-hedges.json', 'cemetery-quarters.json', 'cemetery-walls.json', 'far-cemeteries.json', 'far-hedges.json', 'far-houses.json',
    'far-parks.json', 'far-paving.json', 'garden-bushes.json', 'garden-paving.json', 'garden-steps.json', 'highway-signs.json', 'kerb-parking.json', 'outskirts.bin', 'park-fences.json',
    'park-hedges.json', 'park-walls.json', 'pitches.json', 'plot-edges.json', 'skate-park.json', 'soil.json', 'tram-lines.json', 'trees.bin'],
  models: ['bench.glb', 'house-kit.glb', 'lime-wood.glb', 'shelter.glb'],
  materials: ['leaves.webp', 'trees-above-colour.webp', 'trees-above-sun.webp', 'trees-colour.webp', 'trees-sun.webp'],
  shops: ['people.webp', 'rooms.webp'],
};
/** The same for Standard alone: Cinematic has larger ones of its own. Not the materials that are only fetched `near` a place that has them. */
const STANDARD = {
  models: ['backpack.glb', 'helmet.glb', 'rider.glb'],
  'models/people': ['female_01.glb', 'female_05.glb', 'female_07.glb', 'female_11.glb', 'female_13.glb', 'female_15.glb', 'female_17.glb', 'female_child_01.glb', 'hair.webp', 'male_02.glb', 'male_04.glb', 'male_06.glb', 'male_07.glb', 'male_08.glb', 'male_12.glb', 'male_20.glb', 'male_child_01.glb', 'moves.glb', 'people.json'],
  materials: Object.keys(MATERIALS).filter((name) => MATERIALS[name].standard !== false && !MATERIALS[name].near).flatMap((name) => [`${name}-colour.webp`, `${name}-relief.webp`]),
};

export const filesAhead = (quality) => [AHEAD, quality === 'standard' ? STANDARD : {}].flatMap(Object.entries).flatMap(([dir, files]) => files.map((file) => `${dir}/${file}`));

export function fetchAhead(quality) {
  for (const file of filesAhead(quality)) fetch(`${import.meta.env.BASE_URL}${file}`, { priority: 'low' }).catch(() => {}); // the feature that needs it reports the fault
}
