// node heap.mjs <dir> <query>: which code made the JS objects still alive when the city is ready (sampled)
import {createServer} from 'node:http';import {readFile} from 'node:fs/promises';import {createRequire} from 'node:module';
const {chromium}=createRequire('/opt/node22/lib/node_modules/')('playwright');const [,,dir,q='quality=standard']=process.argv;
const T={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',svg:'image/svg+xml'};
const server=createServer(async(q,r)=>{let p=new URL(q.url,'http://x').pathname;if(p==='/')p='/index.html';try{const b=await readFile(dir+p);r.writeHead(200,{'content-type':T[p.split('.').pop()]||'application/octet-stream'});r.end(b)}catch{r.writeHead(404);r.end()}});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const page=await browser.newPage({viewport:{width:1280,height:720}});
const cdp=await page.context().newCDPSession(page);await cdp.send('HeapProfiler.enable');await cdp.send('HeapProfiler.startSampling',{samplingInterval:65536,stackDepth:24});
await page.goto(`http://127.0.0.1:${server.address().port}/?lang=en&${q}`);await page.waitForFunction(()=>window.__game?.ready,null,{timeout:900000});
await cdp.send('HeapProfiler.collectGarbage');await page.waitForTimeout(1500);
const u=await cdp.send('Runtime.getHeapUsage');const {profile}=await cdp.send('HeapProfiler.getSamplingProfile');
const M=x=>(x/2**20).toFixed(1);console.log('heap',M(u.usedSize),'buffers',M(u.backingStorageSize));
const self={},stack={};let sum=0;(function walk(n,path){const f=n.callFrame,nm=(f.functionName||'·')+':'+(f.lineNumber+1);const p=[nm,...path];const s=n.selfSize;if(s){sum+=s;self[nm]=(self[nm]??0)+s;const k=p.slice(0,6).join(' < ');stack[k]=(stack[k]??0)+s}for(const c of n.children)walk(c,p)})(profile.head,[]);
console.log('sampled',M(sum));for(const o of[self,stack]){console.log('----');for(const[k,v]of Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,60))console.log(M(v),k)}
await browser.close();process.exit()
