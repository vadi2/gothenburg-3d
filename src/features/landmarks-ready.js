// Waits until the landmark houses stand, which a worker models meanwhile (landmarks-buildings.js): from here on features ask where their
// steps and terraces are, so that no lamp, rack, tree or café table lands on them. Most of the time they are done long before.
export default {
  name: 'landmarks-ready',
  order: 39, // after the streets, before furniture.js
  async init(ctx) { await ctx.landmarksReady?.catch(() => {}); }, // main.js reports what went wrong
};
