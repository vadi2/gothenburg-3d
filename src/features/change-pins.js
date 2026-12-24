// Pins on the city seen from above, where the agents changed something in the last hours: see src/ui/change-pins.js.
// Like the card (live-card.js) only in the published game, and only once the city can be played.
export default {
  name: 'change-pins',
  order: 96,
  init(ctx) {
    if (!document.querySelector('meta[name=updates]') || hidden()) return;
    let wait = 2, pins = null;
    ctx.onUpdate((dt) => {
      if (pins) pins.follow(dt);
      else if (!ctx.loading.active && wait > 0 && (wait -= dt) <= 0) {
        import('../ui/change-pins.js').then(({ createPins }) => { pins = createPins(ctx); }).catch((err) => console.warn('[change-pins]', err.message)); // the city is whole without them
      }
    });
  },
};

function hidden() { try { return localStorage.getItem('gothenburg3d.hiddenPins'); } catch { return null; } }
