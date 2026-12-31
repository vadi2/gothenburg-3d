import {open} from './lib.mjs';const [,,b,q='standard']=process.argv;const g=await open('builds/'+b,`t=19.25&lang=en&quality=${q}`,{width:1280,height:720}),p=g.page;
// name, land x z, camera x y z, look at x y z (y above ground)
const G=await p.evaluate(()=>{const m={};for(const g of __game.ctx.posts.find(q=>q.kind==='grave').items){const k=Math.floor(g.x/60)+','+Math.floor(g.z/60);(m[k]??=[]).push(g)}const out=[];for(const l of Object.values(m).sort((a,b)=>b.length-a.length)){const x=l.reduce((s,g)=>s+g.x,0)/l.length,z=l.reduce((s,g)=>s+g.z,0)/l.length;if(out.every(o=>Math.hypot(o[0]-x,o[1]-z)>700)){out.push([Math.round(x),Math.round(z),l.length]);if(out.length===3)break}}return out});console.log(JSON.stringify(G));
const S=[['pitch-a',-1632,3216,-1632,14,3240,-1632,0,3205],['pitch-b',3715,1183,3740,25,1215,3700,0,1170],['pitch-c',2831,2665,2850,12,2690,2825,0,2660],['paving',-4320,3680,-4320,18,3680+25,-4320,0,3680],['far',545,800,545,130,800,300,20,-1200]];
await p.evaluate(()=>{const r=window.requestAnimationFrame.bind(window),q=[];window.__stop=false;window.requestAnimationFrame=f=>__stop?(q.push(f),0):r(f);window.__go=()=>{__stop=false;for(const f of q.splice(0))r(f)}});
await p.waitForTimeout(1500);
for(const [n,x,z,cx,cy,cz,lx,ly,lz] of S){await p.evaluate(([x,z])=>__game.ctx.land(x,z,true),[x,z]);await p.waitForFunction(()=>!__game.ctx.loading.active&&__game.ctx.mode==='ride',null,{timeout:120000});await p.waitForTimeout(q==='cinematic'?9000:6000);
await p.evaluate(([cx,cy,cz,lx,ly,lz])=>{const c=__game.ctx,h=c.heightAt;window.__stop=true;c.mode='x';for(let i=0;i<40;i++){c.camera.position.set(cx,h(cx,cz)+cy,cz);c.camera.lookAt(lx,h(lx,lz)+ly,lz);c.camera.updateMatrixWorld();c._update(i<39?.05:0)}},[cx,cy,cz,lx,ly,lz]);
const d=await p.evaluate(()=>{const c=__game.ctx;c.renderer.render(c.scene,c.camera);return c.renderer.domElement.toDataURL('image/png')});
(await import('node:fs')).writeFileSync(`pm/pd-${n}-${q[0]}-${b}.png`,Buffer.from(d.split(',')[1],'base64'));
await p.evaluate(()=>{__game.ctx.mode='ride';__go()})}
console.log(b,q,g.errs.filter(e=>!/KHR_par/.test(e)),await p.evaluate(()=>__game.errors));await g.close();process.exit()
