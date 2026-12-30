// "Ride there" on updates.html, while the game it was opened from is still there: the link leads to this tab with #ride=x,z behind its address,
// which loads nothing again, and the game goes on at that place. See openGame() in public/updates/page.js.
export default {
  name: 'ride-there',
  order: 97,
  init(ctx) {
    let to = null; // where to; the last one asked for counts
    const onTheWay = () => ctx.loading.active || ctx.mode === 'landing'; // another landing: until it is over ctx.land() or player.walk() does nothing
    addEventListener('hashchange', async () => {
      const [, x, z] = /^#ride=(-?\d{1,5}),(-?\d{1,5})$/.exec(location.hash) ?? [], waiting = to;
      if (x === undefined) return;
      history.replaceState(history.state, '', location.pathname + location.search); // the next one may be the same place
      to = [Number(x), Number(z)];
      if (waiting) return;
      try {
        const { nothingLarge } = await import('../ui/live-feed.js');
        await nothingLarge(); // behind a large picture nobody would see it
        while (onTheWay()) await new Promise((r) => setTimeout(r, 100));
        if (ctx.minimap?.full?.open) ctx.minimap.full.toggle();
        ctx.player.walk(false);
        ctx.land(...to, ctx.mode !== 'fly', null, true);
      } finally { to = null; }
    });
  },
};
