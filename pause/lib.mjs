import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import { createRequire } from 'node:module';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
export async function open(dir, q, vp={width:1280,height:720}) {
  const T={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',svg:'image/svg+xml',png:'image/png'};
  const server = createServer(async (q,r)=>{let p=new URL(q.url,'http://x').pathname; if(p==='/')p='/index.html';
    try{const b=await readFile(dir+p); r.writeHead(200,{'content-type':T[p.split('.').pop()]||'application/octet-stream'}); r.end(b);}catch{r.writeHead(404);r.end();}});
  await new Promise(r=>server.listen(0,'127.0.0.1',r)); const PORT=server.address().port;
  const browser = await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const page = await browser.newPage({viewport:vp});
  const errs=[]; page.on('console',m=>['error','warning'].includes(m.type())&&!/GL_CLOSE|Clock/.test(m.text())&&errs.push(m.text().slice(0,300))); page.on('pageerror',e=>errs.push(String(e)));
  await page.addInitScript(()=>{window.__bar=[[0,0]];const n=()=>{const b=document.getElementById('loading-bar');if(!b)return setTimeout(n,20);new MutationObserver(()=>{const v=+(b.style.transform.match(/[\d.]+/)||[0])[0]*100;if(v>window.__bar.at(-1)[1])window.__bar.push([performance.now(),v])}).observe(b,{attributes:true,attributeFilter:['style']})};n()});
  await page.goto(`http://localhost:${PORT}/?${q}`);
  await page.waitForFunction(()=>window.__game?.ready,null,{timeout:300000});
  return {page,errs,close:async()=>{await browser.close();server.close();server.closeAllConnections();}};
}
