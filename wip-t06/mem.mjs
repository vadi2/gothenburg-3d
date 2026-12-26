// node mem.mjs <dir> <query> [w h dpr] : memory while loading and riding
import {createServer} from 'node:http';import {readFile} from 'node:fs/promises';import {readFileSync,readdirSync,writeFileSync} from 'node:fs';import {createRequire} from 'node:module';
const {chromium}=createRequire('/opt/node22/lib/node_modules/')('playwright');
const [,,dir,q='quality=standard',w=1280,h=720,dpr=1]=process.argv;
const T={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',svg:'image/svg+xml'};
const server=createServer(async(q,r)=>{let p=new URL(q.url,'http://x').pathname;if(p==='/')p='/index.html';try{const b=await readFile(dir+p);r.writeHead(200,{'content-type':T[p.split('.').pop()]||'application/octet-stream'});r.end(b)}catch{r.writeHead(404);r.end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-precise-memory-info']});
const page=await(await browser.newContext({viewport:{width:+w,height:+h},deviceScaleFactor:+dpr})).newPage();
await page.addInitScript(()=>{const P=WebGL2RenderingContext.prototype;
 const G=window.__gl={buf:0,tex:0,rb:0,peak:0,most:0,tx:new Map(),bf:new Map(),r:new Map()};const pk=()=>{const s=G.buf+G.tex+G.rb;if(s>G.most)G.most=s};
 const B={0x8058:4,0x8C43:4,0x881A:8,0x8814:16,0x8229:1,0x822B:2,0x822D:2,0x822E:4,0x822F:4,0x8230:8,0x8C3A:4,0x8D62:2,0x81A6:4,0x81A5:2,0x88F0:4,0x8CAC:4,0x8CAD:8,0x1908:4,0x1907:4,0x1903:1,0x8051:4,0x8C41:4};
 const bpp=f=>B[f]??4;const set=(m,k,o,v,f)=>{const a=m.get(o)??0;m.set(o,v);G[f]+=v-a;pk()};
 const bnd=(gl,t)=>gl.getParameter({0x0DE1:0x8069,0x806F:0x806A,0x8C1A:0x8C1D,0x8513:0x8514}[t]??0x8514);
 const wrap=(n,f)=>{const o=P[n];P[n]=function(...a){const r=o.apply(this,a);try{f(this,a)}catch(e){}return r}};
 wrap('bufferData',(gl,a)=>{const o=gl.getParameter(a[0]===0x8892?0x8894:a[0]===0x8893?0x8895:0x8A28);const n=typeof a[1]==='number'?a[1]:a[4]?a[4]*a[1].BYTES_PER_ELEMENT:a[1].byteLength;set(G.bf,0,o,n,'buf')});
 wrap('deleteBuffer',(gl,[o])=>{if(o){G.buf-=G.bf.get(o)??0;G.bf.delete(o)}});
 const st=(gl,t,lv,f,w,h,d)=>{let s=0;for(let i=0;i<lv;i++)s+=Math.max(1,w>>i)*Math.max(1,h>>i)*(t===0x806F?Math.max(1,d>>i):d);set(G.tx,0,bnd(gl,t),s*bpp(f),'tex')};
 const cube=t=>t===0x8513?6:1;
 wrap('texStorage2D',(gl,[t,l,f,w,h])=>st(gl,t,l,f,w,h,cube(t)));wrap('texStorage3D',(gl,[t,l,f,w,h,d])=>st(gl,t,l,f,w,h,d));
 wrap('texImage2D',(gl,a)=>{const lv=a[1];if(lv)return;let w,h;if(a.length>=8){w=a[3];h=a[4]}else{const s=a[5];w=s.width||s.videoWidth;h=s.height}const t=a[0],T2=t>=0x8515&&t<=0x851A?0x8513:t;set(G.tx,0,bnd(gl,T2),w*h*bpp(a[2])*(T2===0x8513?6:1),'tex')});
 wrap('generateMipmap',(gl,[t])=>{const o=bnd(gl,t);if(!o.__m){o.__m=1;}});
 wrap('deleteTexture',(gl,[o])=>{if(o){G.tex-=G.tx.get(o)??0;G.tx.delete(o)}});
 wrap('renderbufferStorageMultisample',(gl,[,s,f,w,h])=>set(G.r,0,gl.getParameter(0x8CA7),w*h*bpp(f)*Math.max(1,s),'rb'));wrap('renderbufferStorage',(gl,[,f,w,h])=>set(G.r,0,gl.getParameter(0x8CA7),w*h*bpp(f),'rb'));wrap('deleteRenderbuffer',(gl,[o])=>{if(o){G.rb-=G.r.get(o)??0;G.r.delete(o)}});
});
const cdp=await page.context().newCDPSession(page);
const procs=()=>{const o={};for(const p of readdirSync('/proc').filter(x=>/^\d+$/.test(x)))try{const c=readFileSync(`/proc/${p}/cmdline`,'utf8');const t=c.match(/--type=(renderer|gpu-process)/)?.[1];if(!t)continue;const s=readFileSync(`/proc/${p}/status`,'utf8');const an=+s.match(/RssAnon:\s+(\d+)/)[1],sh=+(s.match(/RssShmem:\s+(\d+)/)?.[1]??0);const e=(o[t]??={a:0,s:0});e.a+=an/1024|0;e.s+=sh/1024|0}catch{}return o};
const log=[],t0=Date.now();let peak={},stage='load';const tick=setInterval(()=>{const p=procs();const r=p.renderer?.a??0,g=(p['gpu-process']?.a??0)+(p['gpu-process']?.s??0);log.push([Date.now()-t0,stage,r,g]);for(const[k,v]of[['tab',r],['gpu',g],['sum',r+g]])peak[stage+' '+k]=Math.max(peak[stage+' '+k]??0,v)},250);
const M=x=>Math.round(x/2**20);
const say=async(n)=>{const g=await page.evaluate(()=>{const G=__gl;return{buf:G.buf,tex:G.tex,rb:G.rb,most:G.most,top:[...G.tx.values()].sort((a,b)=>b-a).slice(0,12)}});const before=await cdp.send('Runtime.getHeapUsage');const pr=procs();await cdp.send('HeapProfiler.collectGarbage');await page.waitForTimeout(1500);const u=await cdp.send('Runtime.getHeapUsage'),p2=procs();
 console.log(n,JSON.stringify({proc:pr,afterGC:p2,heapBefore:M(before.usedSize),buffersBefore:M(before.backingStorageSize),heap:M(u.usedSize),heapTotal:M(u.totalSize),embed:M(u.embedderHeapUsedSize??0),buffers:M(u.backingStorageSize??0),glBuf:M(g.buf),glTex:M(g.tex),glRb:M(g.rb),glMost:M(g.most),top:g.top.map(M)}))};
await page.goto(`http://127.0.0.1:${server.address().port}/?lang=en&${q}`);await page.waitForFunction(()=>window.__game?.ready,null,{timeout:600000});
console.log('ready',Date.now()-t0,'peak',JSON.stringify(peak));stage='ready';await say('READY');
if(!process.env.LOADONLY){stage='ride';for(const[x,z]of[[545,800],[-800,900],[-2300,2100],[2400,1500],[-3500,-1500]]){await page.evaluate(([x,z])=>__game.ctx.land(x,z,true),[x,z]);await page.waitForFunction(()=>!__game.ctx.loading.active&&__game.ctx.mode==='ride',null,{timeout:90000});await page.evaluate(()=>{__game.player.autopilot={throttle:1,steer:0.05}});await page.waitForTimeout(8000)}
await say('RIDDEN')}
console.log('peak',JSON.stringify(peak));writeFileSync(`mem-${dir.split('/').pop()}-${q.replace(/\W/g,'_')}.json`,JSON.stringify(log));clearInterval(tick);await browser.close();server.close();process.exit()
