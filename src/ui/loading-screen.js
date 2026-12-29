// The screen that hides the city until all of it is there (src/core/loading.js knows what that is).
import { t } from '../core/i18n.js';

const NAMES = { // feature -> what it is doing, for people. Anything else is 'Building the city'
  buildings: t('Building the houses'), 'landmarks-buildings': t('Building the landmarks'), 'landmarks-city': t('Building the landmarks'), 'landmarks-river': t('Building the harbour'),
  terrain: t('Shaping the hills'), 'terrain-drape': t('Shaping the hills'), 'terrain-crags': t('Shaping the rocks'), landuse: t('Laying out parks'), water: t('Filling the canals'), bridges: t('Building the bridges'),
  roads: t('Paving the streets'), 'street-details': t('Laying kerbs and crossings'), 'street-surfaces': t('Paving the streets'), 'track-beds': t('Laying the tram tracks'), catenary: t('Hanging the tram wires'),
  'tram-platforms': t('Building the tram stops'), trams: t('Sending out the trams'), trees: t('Planting the trees'), yards: t('Tidying the yards'), 'terrain-yards': t('Tidying the yards'), gardens: t('Planting the gardens'),
  shops: t('Opening the shops'), furniture: t('Putting out benches and lamps'), posts: t('Putting out benches and lamps'), 'hung-lamps': t('Hanging the street lamps'), doorsteps: t('Sweeping the doorsteps'), cemeteries: t('Tending the cemeteries'),
  traffic: t('Letting the traffic in'), 'parking-bays': t('Parking the cars'), people: t('Waking the people'), boats: t('Launching the boats'), 'bike-share': t('Pumping up the bikes'), outskirts: t('Drawing the horizon'), environment: t('Lighting the sky'),
};
const FACTS = [
  t('Gothenburg was founded in 1621. Dutch engineers drew its canals.'),
  t('Trams have run here since 1879. The first ones were pulled by horses.'),
  t('Many houses in Haga have two floors of wood on a ground floor of stone. They are called landshövdingehus.'),
  t('Poseidon has stood on Götaplatsen since 1931.'),
  t('Under Älvsborgsbron there are 45 metres of air, for the ships.'),
  t('Once you ride: F takes you back into the air, M opens the map.'),
  t('Slottsskogen has been the city’s park since 1874.'),
];
const FACT_MS = 7000;

export function createLoadingScreen() {
  const el = (id) => document.getElementById(id);
  const screen = el('loading'), bar = el('loading-bar'), track = bar.parentElement, message = el('loading-msg'), fact = el('loading-fact'), say = el('loading-say');
  let part = 0, said = 0, up = true, n = Math.floor(Math.random() * FACTS.length);
  const text = (node, words) => { if (node.textContent !== words) node.textContent = words; };
  const nextFact = () => text(fact, FACTS[n++ % FACTS.length]);
  nextFact();
  const facts = setInterval(nextFact, FACT_MS);
  // The keys and the wheel belong to the game, which runs already behind the screen.
  const hold = (e) => { if (up) e.stopImmediatePropagation(); };
  for (const type of ['keydown', 'wheel']) addEventListener(type, hold, { capture: true, passive: true });

  return {
    /** what: a feature, or a text; f: 0..1. The bar never goes back. */
    show(what, f = part) {
      if (!up) return;
      if (what) text(message, NAMES[what] ?? (what.includes(' ') ? t(what) : t('Building the city')));
      part = Math.max(part, Math.min(1, f));
      bar.style.transform = `scaleX(${part.toFixed(3)})`;
      const percent = Math.round(part * 100);
      track.setAttribute('aria-valuenow', percent);
      if (percent >= said + 25 && percent < 100) { said = percent - (percent % 25); text(say, t('{percent} percent loaded', { percent: said })); }
    },
    /** The city appears. */
    lift() {
      if (!up) return;
      up = false;
      clearInterval(facts);
      text(say, t('The city is ready'));
      screen.classList.add('done');
    },
    /** A few words over a picture that stands still before a landing; the style shows them only when it takes long enough to be noticed. */
    wait(on, words = t('Landing')) {
      let note = el('landing-note');
      if (!note) { note = document.createElement('div'); note.id = 'landing-note'; note.setAttribute('role', 'status'); document.body.append(note); }
      note.classList.toggle('shown', on);
      text(note, on ? words : '');
    },
    /** Nothing to ride through: index.html says so and offers a way on. why: 'network', or an error. */
    fail(why) {
      clearInterval(facts);
      window.__trouble(why);
    },
  };
}
