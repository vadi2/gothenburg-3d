// what stands within 2.2 m of a point: node who.mjs DIR x z r
import { spawn, execSync } from 'node:child_process'; import { createRequire } from 'node:module';
const [dir,X,Z,R]=[process.argv[2],...process.argv.slice(3).map(Number)]; process.chdir(dir);
const {startUndrawn,paceFrames}=await import(dir+'/tests/lib/frames.mjs');
const pw=createRequire(execSync('npm root -g').toString().trim()+'/')('playwright');
const PORT=7950+Math.floor(Math.random()*40);
const s=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--port',String(PORT),'--strictPort','--bypass-lock'],{stdio:'pipe'});
await new Promise(r=>s.stdout.on('data',d=>String(d).includes(PORT)&&r()));
const b=await pw.chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
try{const p=await b.newPage({viewport:{width:640,height:360}});await paceFrames(p);await startUndrawn(p);await p.goto(`http://localhost:${PORT}/?ride&x=${X-10}&z=${Z}&t=14`);await p.waitForFunction(()=>window.__game?.ready,null,{timeout:420000});await p.waitForTimeout(8000);
console.log(await p.evaluate(([X,Z,R])=>{const c=window.__game.ctx,out=[];c.scene.updateMatrixWorld(true);c.scene.traverse(o=>{if(!o.isMesh||!o.geometry?.attributes?.position)return;if(!o.isInstancedMesh&&!o.isBatchedMesh){o.geometry.computeBoundingBox();const bb=o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);if(X<bb.min.x-R||X>bb.max.x+R||Z<bb.min.z-R||Z>bb.max.z+R)return}const P=o.geometry.attributes.position,m=o.matrixWorld.elements;let n=0,x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,z0=1e9,z1=-1e9;const I=o.isInstancedMesh?Math.min(o.count,20000):1;if(P.count>3e6)return;for(let k=0;k<I;k++){let a=[0,0,0];if(o.isInstancedMesh){const q=o.instanceMatrix.array;a=[q[k*16+12],q[k*16+13],q[k*16+14]];if(Math.hypot(a[0]-X,a[2]-Z)<R)n++;continue}
for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),wx=m[0]*x+m[4]*y+m[8]*z+m[12],wy=m[1]*x+m[5]*y+m[9]*z+m[13],wz=m[2]*x+m[6]*y+m[10]*z+m[14];if(Math.hypot(wx-X,wz-Z)<R){n++;x0=Math.min(x0,wx);x1=Math.max(x1,wx);y0=Math.min(y0,wy);y1=Math.max(y1,wy);z0=Math.min(z0,wz);z1=Math.max(z1,wz)}}}
if(n)out.push([o.name||o.parent?.name||o.material?.name||o.type,o.isInstancedMesh?'inst':'',n,...[x0,x1,y0,y1,z0,z1].map(v=>v.toFixed(1))].join(' '))});window.__game.ctx.scene.visible=true;return out.join('\n')},[X,Z,R]))}finally{await b.close();s.kill()}
