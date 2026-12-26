import {createServer} from 'node:http';import {readFile} from 'node:fs/promises';import {createRequire} from 'node:module';
const {chromium}=createRequire('/opt/node22/lib/node_modules/')('playwright');const [,,dir,q='quality=standard']=process.argv;
const T={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',svg:'image/svg+xml'};
const server=createServer(async(q,r)=>{let p=new URL(q.url,'http://x').pathname;if(p==='/')p='/index.html';try{const b=await readFile(dir+p);r.writeHead(200,{'content-type':T[p.split('.').pop()]||'application/octet-stream'});r.end(b)}catch{r.writeHead(404);r.end()}});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const page=await browser.newPage({viewport:{width:1280,height:720}});
await page.goto(`http://127.0.0.1:${server.address().port}/?lang=en&${q}`);await page.waitForFunction(()=>window.__game?.ready,null,{timeout:900000});
const r=await page.evaluate(()=>{const M=x=>+(x/2**20).toFixed(1);const S={};const add=(k,n,o)=>{const e=S[k]??={n:0,by:{}};e.n+=n;e.by[o]=(e.by[o]??0)+n};
 const seenG=new Set(),seenB=new Set(),hash=new Map();
 const roots={};
 __game.ctx.scene.traverse(o=>{const g=o.geometry;if(!g)return;let top=o;while(top.parent&&top.parent!==__game.ctx.scene)top=top.parent;const nm=(top.name||'?')+'/'+(o.name||o.parent?.name||'?').replace(/\d+/g,'#').slice(0,30);
  if(o.isInstancedMesh&&!seenB.has(o.instanceMatrix.array.buffer)){seenB.add(o.instanceMatrix.array.buffer);add('inst',o.instanceMatrix.array.byteLength,nm);if(o.count*64<o.instanceMatrix.array.byteLength)add('inst spare room',o.instanceMatrix.array.byteLength-o.count*64,nm)}
  if(seenG.has(g))return;seenG.add(g);let fresh=0;const P=g.attributes.position;
  for(const k in g.attributes){const a=g.attributes[k],arr=a.array??a.data?.array;if(!arr||seenB.has(arr.buffer))continue;seenB.add(arr.buffer);fresh+=arr.byteLength;add('all attr',arr.byteLength,nm);
   if(arr.buffer.byteLength>arr.byteLength)add('view waste',arr.buffer.byteLength-arr.byteLength,nm);
   if(arr instanceof Float32Array&&arr.length>=9000){if(k==='normal'&&a.itemSize===3)add('float normals ->8B',arr.byteLength/3,nm);else if(k==='color'&&a.itemSize===3){let ok=true;for(let i=0;i<arr.length;i++)if(!(arr[i]>=0&&arr[i]<=1)){ok=false;break}add(ok?'float colours ->6B':'bright colours',arr.byteLength/2,nm)}else if(k!=='position')add('float other: '+k+'/'+a.itemSize,arr.byteLength,nm)}
   if(arr.length>3000){let h=arr.length*31+(arr.BYTES_PER_ELEMENT);const u=new Uint8Array(arr.buffer,arr.byteOffset,arr.byteLength),st=Math.max(1,(u.length/4000)|0);for(let i=0;i<u.length;i+=st)h=(Math.imul(h,31)+u[i])|0;h+=k;if(hash.has(h))add('duplicate',arr.byteLength,nm+':'+k);else hash.set(h,1)}}
  if(g.index&&!seenB.has(g.index.array.buffer)){seenB.add(g.index.array.buffer);add('index',g.index.array.byteLength,nm);if(g.index.array instanceof Uint32Array&&P&&P.count<=65535)add('index could be 16',g.index.array.byteLength/2,nm)}
  if(fresh&&P&&!g.index&&P.array&&!g.isInstancedBufferGeometry&&P.count>=3000){ // local weld
   const as=Object.values(g.attributes).filter(a=>a.array&&a.array.length/a.itemSize===P.count);let kept=0;const recent=[];const n=P.count;let bytes=0;for(const a of as)bytes+=a.itemSize*a.array.BYTES_PER_ELEMENT;
   for(let i=0;i<n;i++){let hit=false;for(let q=0;q<recent.length&&!hit;q++){const j=recent[q];let same=true;for(const a of as){const s=a.itemSize,A=a.array;for(let c=0;c<s;c++)if(A[i*s+c]!==A[j*s+c]){same=false;break}if(!same)break}hit=same}if(!hit){kept++;recent.push(i);if(recent.length>6)recent.shift()}}
   add('weld',(n-kept)*bytes-n*(kept>65535?4:2),nm);add('nonindexed bytes',n*bytes,nm);add('welded away corners (M)',(n-kept)*1.048576,nm)}
 });
 const out={};for(const[k,v]of Object.entries(S))out[k]=[M(v.n),Object.entries(v.by).sort((a,b)=>b[1]-a[1]).slice(0,14).map(([a,b])=>a+' '+M(b)).join(', ')];return out});
for(const[k,v]of Object.entries(r).sort((a,b)=>b[1][0]-a[1][0]))console.log(k,v[0],'|',v[1]);await browser.close();process.exit()
