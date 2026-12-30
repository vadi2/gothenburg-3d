// "Ride there" on updates.html, while the game it was opened from is still there: the link leads to this tab with #ride=x,z behind its address,
// which loads nothing again, and the game goes on at that place. See openGame() in public/updates/page.js.
export default {
  name: 'ride-there',
  order: 97,
  init(ctx) {
    addEventListener('hashchange', async () => {
      const [, x, z] = /^#ride=(-?\d{1,5}),(-?\d{1,5})$/.exec(location.hash) ?? [];
      if (x === undefined) return;
      history.replaceState(history.state, '', location.pathname + location.search); // the next one may be the same place
      const { nothingLarge } = await import('../ui/live-feed.js');
      await nothingLarge(); // behind a large picture nobody would see it
      if (ctx.minimap?.full?.open) ctx.minimap.full.toggle();
      ctx.player.walk(false);
      ctx.land(Number(x), Number(z), ctx.mode !== 'fly', null, true);
    });
  },
};
