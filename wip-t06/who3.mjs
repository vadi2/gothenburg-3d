// node who.mjs <dir> <query>: which code made the array buffers that are still alive when the city is ready
import {open as _o} from './lib.mjs';
import {readFileSync,readdirSync} from 'node:fs';import {createRequire} from 'node:module';import {createServer} from 'node:http';import {readFile} from 'node:fs/promises';
const {chromium}=createRequire('/opt/node22/lib/node_modules/')('playwright');const [,,dir,q='quality=standard']=process.argv;
const T={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json'};
const server=createServer(async(q,r)=>{let p=new URL(q.url,'http://x').pathname;if(p==='/')p='/index.html';try{const b=await readFile(dir+p);r.writeHead(200,{'content-type':T[p.split('.').pop()]||'application/octet-stream'});r.end(b)}catch{r.writeHead(404);r.end()}});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--js-flags=--expose-gc']});const page=await browser.newPage({viewport:{width:1280,height:720}});
await page.addInitScript(()=>{const all=window.__all=[];const MIN=2048;Error.stackTraceLimit=14;const seen=new WeakSet();
 const note=(b,how,stack)=>{if(!b||b.byteLength<MIN||seen.has(b))return;seen.add(b);all.push({r:new WeakRef(b),n:b.byteLength,how,stack:stack??new Error().stack})};
 for(const n of ['Float32Array','Float64Array','Uint8Array','Uint8ClampedArray','Int8Array','Uint16Array','Int16Array','Uint32Array','Int32Array']){const C=window[n];const P=new Proxy(C,{construct(t,a,nt){const o=Reflect.construct(t,a,nt===P?t:nt);if(o.byteLength>=MIN)note(o.buffer,n);return o}});for(const m of ['from','of']){const f=C[m].bind(C);Object.defineProperty(C,m,{configurable:true,value:(...a)=>{const o=f(...a);if(o.byteLength>=MIN)note(o.buffer,n+'.'+m);return o}})}window[n]=P;
  }
 const TA=Object.getPrototypeOf(Float32Array.prototype.constructor.prototype);const proto=Object.getPrototypeOf(new Float32Array(1).constructor.prototype);
 for(const m of ['slice','map','filter']){const o=proto[m];proto[m]=function(...a){const r=o.apply(this,a);if(r.byteLength>=MIN)note(r.buffer,m);return r}}
 const AB=ArrayBuffer;window.ArrayBuffer=new Proxy(AB,{construct(t,a,nt){const o=Reflect.construct(t,a,t);note(o,'ArrayBuffer');return o}});
 const ra=Response.prototype.arrayBuffer;Response.prototype.arrayBuffer=function(){const s=new Error().stack,u=this.url;return ra.call(this).then(b=>{note(b,'fetch',s);return b})};
 const W=Worker;window.Worker=class extends W{constructor(u,o){super(u,o);const nm=String(u).split('/').pop();const dig=(v,d)=>{if(!v||typeof v!=='object'||d>9)return;if(v instanceof AB)return note(v,'worker '+nm,'worker '+nm);if(AB.isView(v))return note(v.buffer,'worker '+nm,'worker '+nm);for(const k in v)dig(v[k],d+1)};this.addEventListener('message',e=>dig(e.data,0))}};
});
page.on('pageerror',e=>console.log('ERR',e.stack.slice(0,1500)));
await page.goto(`http://127.0.0.1:${server.address().port}/?lang=en&${q}`);await page.waitForFunction(()=>window.__game?.ready,null,{timeout:900000});
const r=await page.evaluate(async()=>{for(let i=0;i<4;i++){gc();await new Promise(r=>setTimeout(r,500))}
 const inScene=new Map();const g=__game.ctx.scene;const add=(a,o,k)=>{const b=a?.array?.buffer??a?.data?.array?.buffer;if(b&&!inScene.has(b))inScene.set(b,{o:o.name||o.parent?.name||o.material?.name||'?',k,up:!!a.version||true})};
 g.traverse(o=>{const ge=o.geometry;if(ge){for(const k in ge.attributes)add(ge.attributes[k],o,k);add(ge.index,o,'index')}if(o.isInstancedMesh){add(o.instanceMatrix,o,'inst');add(o.instanceColor,o,'instC')}});
 let scene=0;const byO={},byK={};for(const[b,i]of inScene){scene+=b.byteLength;byO[i.o]=(byO[i.o]??0)+b.byteLength;byK[i.k]=(byK[i.k]??0)+b.byteLength}
 const by={},free={};let tot=0,out=0;for(const e of __all){const b=e.r.deref();if(!b)continue;tot+=e.n;const s=e.stack.split('\n').slice(1).map(l=>{const m=l.match(/at (?:new )?([^ ]+) .*?([\w-]+\.js):(\d+)/)||l.match(/([\w-]+\.js):(\d+)/);return m?(m[3]?m[1]+':'+m[3]:m[1]+':'+m[2]):l.trim().slice(0,60)}).filter(x=>!/note|construct|Object\.of|:1$/.test(x)&&!/^Proxy/.test(x)).slice(0,5).join(' < ');const k=(inScene.has(b)?'S ':'- ')+e.how+' | '+s;(by[k]??=[0,0]);by[k][0]+=e.n;by[k][1]++;if(!inScene.has(b))out+=e.n}
 for(const e of __all){const b=e.r.deref();if(b)inScene.delete(b)}let unt=0;const uo={};for(const[b,i]of inScene){unt+=b.byteLength;const k=i.o+':'+i.k;uo[k]=(uo[k]??0)+b.byteLength}window.__unt=[unt,Object.entries(uo).sort((a,b)=>b[1]-a[1]).slice(0,25)];const wasm=performance.memory;const top=(o,n)=>Object.entries(o).filter(([k])=>typeof o[k]==='number'||k[0]==='-').sort((a,b)=>(b[1][0]??b[1])-(a[1][0]??a[1])).slice(0,n);
 return{tot,out,scene,byK:top(byK,15),byO:top(byO,40),by:top(by,70)}});
const un=await page.evaluate(()=>__unt);console.log('scene but untracked',(un[0]/2**20).toFixed(0),un[1].map(([k,v])=>k+' '+(v/2**20).toFixed(1)).join(', '));const cdp=await page.context().newCDPSession(page);console.log(await cdp.send('Runtime.getHeapUsage'));const M=x=>(x/2**20).toFixed(1);console.log('tracked alive',M(r.tot),'of it not in scene',M(r.out),'scene',M(r.scene));console.log(r.byK.map(([k,v])=>k+' '+M(v)).join(', '));console.log(r.byO.map(([k,v])=>k+' '+M(v)).join(', '));for(const[k,v]of r.by)console.log(M(v[0]),v[1],k);
await browser.close();process.exit();
