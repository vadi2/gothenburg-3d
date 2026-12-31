const { cityPage } = await import(process.cwd() + '/tests/lib/city-page.mjs');
const city = await cityPage({ t: 14 });
try { const o = await city.page.evaluate(() => { const { ctx } = window.__game; const g=(x0,z0,x1,z1,s)=>{const r=[];for(let z=z0;z<=z1;z+=s){const l=[];for(let x=x0;x<=x1;x+=s){const n=ctx.nearestRoad(x,z,3);l.push(ctx.heightAt(x,z).toFixed(1)+(ctx.blockedAt(x,z)?'#':n?'r':' '));}r.push(z+': '+l.join(' '));}return ['x '+x0+'+'+s,...r].join('\n');};
 return [g(738,1268,766,1314,4),g(820,1270,884,1322,4),g(1396,880,1456,922,6),g(272,-286,296,-270,3)].join('\n\n');}); console.log(o);} finally { await city.close(); }
