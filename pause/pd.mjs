import {open} from './lib.mjs';const [,,b,q='standard']=process.argv;const g=await open('builds/'+b,`t=19.25&lang=en&quality=${q}`,{width:1280,height:720}),p=g.page;
// name, land x z, camera x y z, look at x y z (y above ground)
const G=await p.evaluate(()=>{const m={};for(const g of __game.ctx.posts.find(q=>q.kind==='grave').items){const k=Math.floor(g.x/60)+','+Math.floor(g.z/60);(m[k]??=[]).push(g)}const out=[];for(const l of Object.values(m).sort((a,b)=>b.length-a.length)){const x=l.reduce((s,g)=>s+g.x,0)/l.length,z=l.reduce((s,g)=>s+g.z,0)/l.length;if(out.every(o=>Math.hypot(o[0]-x,o[1]-z)>700)){out.push([Math.round(x),Math.round(z),l.length]);if(out.length===3)break}}return out});console.log(JSON.stringify(G));
const S=[...G.map(([x,z],i)=>['grave'+(i+1),x-28,z,x-28,2.6,z,x,0.5,z+4]),['edge-east',4650,-700,4650,30,-700,4850,0,-900],['edge-south',2600,4300,2600,40,4300,2800,0,4600],['yards',3300,2600,3300,25,2600,3450,0,2750],['rails',3006,5700,3006,12,5700,3030,0,5800],['avenyn',545,800,545,2,800,580,2,860]];
await p.evaluate(()=>{const r=window.requestAnimationFrame.bind(window),q=[];window.__stop=false;window.requestAnimationFrame=f=>__stop?(q.push(f),0):r(f);window.__go=()=>{__stop=false;for(const f of q.splice(0))r(f)}});
await p.waitForTimeout(1500);
for(const [n,x,z,cx,cy,cz,lx,ly,lz] of S){await p.evaluate(([x,z])=>__game.ctx.land(x,z,true),[x,z]);await p.waitForFunction(()=>!__game.ctx.loading.active&&__game.ctx.mode==='ride',null,{timeout:120000});await p.waitForTimeout(q==='cinematic'?9000:6000);
await p.evaluate(([cx,cy,cz,lx,ly,lz])=>{const c=__game.ctx,h=c.heightAt;window.__stop=true;c.mode='x';for(let i=0;i<40;i++){c.camera.position.set(cx,h(cx,cz)+cy,cz);c.camera.lookAt(lx,h(lx,lz)+ly,lz);c.camera.updateMatrixWorld();c._update(i<39?.05:0)}},[cx,cy,cz,lx,ly,lz]);
const d=await p.evaluate(()=>{const c=__game.ctx;c.renderer.render(c.scene,c.camera);return c.renderer.domElement.toDataURL('image/png')});
(await import('node:fs')).writeFileSync(`pm/pd-${n}-${q[0]}-${b}.png`,Buffer.from(d.split(',')[1],'base64'));
await p.evaluate(()=>{__game.ctx.mode='ride';__go()})}
console.log(b,q,g.errs.filter(e=>!/KHR_par/.test(e)),await p.evaluate(()=>__game.errors));await g.close();process.exit()
