// The card at the bottom right that shows what the agents have just changed: see src/ui/live-card.js.
// Only the published game has a list of changes (scripts/updates-copy.mjs leaves the mark). Fetched when the city is playable, never before.
export default {
  name: 'live-card',
  order: 95,
  init(ctx) {
    if (!document.querySelector('meta[name=updates]') || closed()) return;
    let wait = 1.5, card = null;
    ctx.onUpdate((dt) => {
      if (card) card.follow(ctx.mode);
      else if (!ctx.loading.active && wait > 0 && (wait -= dt) <= 0) {
        import('../ui/live-card.js').then(({ createLiveCard }) => { card = createLiveCard(); }).catch((err) => console.warn('[live-card]', err.message)); // the plain link is still there
      }
    });
  },
};

function closed() { try { return localStorage.getItem('gothenburg3d.closedLive'); } catch { return null; } }
