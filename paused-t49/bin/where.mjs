// lists path signs and views on them
import { createRequire } from 'node:module'; import { spawn, execSync } from 'node:child_process'; import { writeFileSync } from 'node:fs';
const pw=createRequire(execSync('npm root -g').toString().trim()+'/')('playwright');
const { startUndrawn, hurry } = await import(process.env.ROOT+'/tests/lib/frames.mjs');
const port=7000+Math.floor(Math.random()*1000), server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--port',String(port),'--strictPort','--bypass-lock'],{cwd:process.env.ROOT});
await new Promise(r=>server.stdout.on('data',d=>String(d).includes(String(port))&&r()));
const b=await pw.chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await b.newPage(); p.on('pageerror',e=>console.error('PAGE',String(e)));
await startUndrawn(p); await p.goto(`http://localhost:${port}/?ride&x=0&z=300&t=14`); await p.waitForFunction(()=>window.__game?.ready,null,{timeout:100000}); await hurry(p,true);
await p.waitForFunction(()=>window.__game.ctx.posts.some(q=>q.items[0]?.ux!==undefined&&q.kind==='sign'),null,{timeout:60000}).catch(()=>{});
const r=await p.evaluate(()=>{const {ctx}=window.__game;return {errors:window.__game.errors,lists:ctx.posts.filter(q=>q.kind==='sign').map(q=>q.items.length),counts:ctx.streetDetails?.counts??null,items:ctx.posts.filter(q=>q.kind==='sign')[1].items.map(i=>[i.x,i.z,i.ux,i.uz])}});
writeFileSync(process.argv[2],JSON.stringify(r)); console.log(r.errors,r.lists,r.items.length); await b.close(); server.kill(); process.exit(0);
