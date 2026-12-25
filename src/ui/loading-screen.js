// The screen that hides the city until all of it is there (src/core/loading.js knows what that is).
const NAMES = { // feature -> what it is doing, for people. Anything else is 'Building the city'
  buildings: 'Building the houses', 'landmarks-buildings': 'Building the landmarks', 'landmarks-city': 'Building the landmarks', 'landmarks-river': 'Building the harbour',
  terrain: 'Shaping the hills', 'terrain-drape': 'Shaping the hills', 'terrain-crags': 'Shaping the rocks', landuse: 'Laying out parks', water: 'Filling the canals', bridges: 'Building the bridges',
  roads: 'Paving the streets', 'street-details': 'Laying kerbs and crossings', 'street-surfaces': 'Paving the streets', 'track-beds': 'Laying the tram tracks', catenary: 'Hanging the tram wires',
  'tram-platforms': 'Building the tram stops', trams: 'Sending out the trams', trees: 'Planting the trees', yards: 'Tidying the yards', 'terrain-yards': 'Tidying the yards', gardens: 'Planting the gardens',
  shops: 'Opening the shops', furniture: 'Putting out benches and lamps', posts: 'Putting out benches and lamps', 'hung-lamps': 'Hanging the street lamps', doorsteps: 'Sweeping the doorsteps', cemeteries: 'Tending the cemeteries',
  traffic: 'Letting the traffic in', 'parking-bays': 'Parking the cars', people: 'Waking the people', boats: 'Launching the boats', 'bike-share': 'Pumping up the bikes', outskirts: 'Drawing the horizon', environment: 'Lighting the sky',
};
const FACTS = [
  'Gothenburg was founded in 1621. Dutch engineers drew its canals.',
  'Trams have run here since 1879. The first ones were pulled by horses.',
  'Many houses in Haga have two floors of wood on a ground floor of stone. They are called landshövdingehus.',
  'Poseidon has stood on Götaplatsen since 1931.',
  'Under Älvsborgsbron there are 45 metres of air, for the ships.',
  'Once you ride: F takes you back into the air, M opens the map.',
  'Slottsskogen has been the city’s park since 1874.',
];
const FACT_MS = 7000;

export function createLoadingScreen() {
  const el = (id) => document.getElementById(id);
  const screen = el('loading'), bar = el('loading-bar'), track = bar.parentElement, message = el('loading-msg'), fact = el('loading-fact'), say = el('loading-say');
  let part = 0, said = 0, up = true, n = Math.floor(Math.random() * FACTS.length);
  const text = (node, t) => { if (node.textContent !== t) node.textContent = t; };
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
      if (what) text(message, NAMES[what] ?? (what.includes(' ') ? what : 'Building the city'));
      part = Math.max(part, Math.min(1, f));
      bar.style.transform = `scaleX(${part.toFixed(3)})`;
      const percent = Math.round(part * 100);
      track.setAttribute('aria-valuenow', percent);
      if (percent >= said + 25 && percent < 100) { said = percent - (percent % 25); text(say, `${said} percent loaded`); }
    },
    /** The city appears. */
    lift() {
      if (!up) return;
      up = false;
      clearInterval(facts);
      text(say, 'The city is ready');
      screen.classList.add('done');
    },
    /** A few words over a picture that stands still before a landing; the style shows them only when it takes long enough to be noticed. */
    wait(on) {
      let note = el('landing-note');
      if (!note) { note = document.createElement('div'); note.id = 'landing-note'; note.setAttribute('role', 'status'); document.body.append(note); }
      note.classList.toggle('shown', on);
      text(note, on ? 'Landing' : '');
    },
    /** Nothing to ride through: says so and offers another try. */
    fail(why) {
      clearInterval(facts);
      window.__loadFailed?.(why);
    },
  };
}
