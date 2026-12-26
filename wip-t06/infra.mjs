import {createServer} from 'node:http';import {readFile} from 'node:fs/promises';import {writeFileSync} from 'node:fs';import {createRequire} from 'node:module';
const {chromium}=createRequire('/opt/node22/lib/node_modules/')('playwright');const [,,dir,q='quality=standard']=process.argv;
const T={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',svg:'image/svg+xml'};
const server=createServer(async(q,r)=>{let p=new URL(q.url,'http://x').pathname;if(p==='/')p='/index.html';try{const b=await readFile(dir+p);r.writeHead(200,{'content-type':T[p.split('.').pop()]||'application/octet-stream'});r.end(b)}catch{r.writeHead(404);r.end()}});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const page=await browser.newPage({viewport:{width:1280,height:720}});
const cdp=await page.context().newCDPSession(page);const b=await browser.newBrowserCDPSession();
await page.goto(`http://127.0.0.1:${server.address().port}/?lang=en&${q}`);await page.waitForFunction(()=>window.__game?.ready,null,{timeout:900000});
await cdp.send('HeapProfiler.collectGarbage');await page.waitForTimeout(2000);
const ev=[];b.on('Tracing.dataCollected',e=>ev.push(...e.value));
await b.send('Tracing.start',{transferMode:'ReportEvents',traceConfig:{includedCategories:['disabled-by-default-memory-infra'],excludedCategories:['*'],memoryDumpConfig:{triggers:[]}}});
const d=await b.send('Tracing.requestMemoryDump',{levelOfDetail:'detailed'});console.log(d);const done=new Promise(r=>b.once('Tracing.tracingComplete',r));await b.send('Tracing.end');await done;
const names={};for(const e of ev)if(e.name==='process_name')names[e.pid]=e.args.name;
const by={};for(const e of ev)if(e.ph==='v'){const a=e.args.dumps;const P=by[e.pid]??={};if(a.process_totals)P.totals=a.process_totals;Object.assign(P.alloc??={},a.allocators??{})}
for(const[pid,P]of Object.entries(by)){console.log('=====',names[pid],pid,JSON.stringify(P.totals??{}).slice(0,300));const rows=Object.entries(P.alloc).map(([k,v])=>[k,parseInt(v.attrs?.effective_size?.value??v.attrs?.size?.value??'0',16)/2**20]).filter(([k,v])=>v>8&&k.split('/').length<=4).sort((a,b)=>b[1]-a[1]).slice(0,45);for(const[k,v]of rows)console.log(v.toFixed(0),k)}
await browser.close();process.exit()
