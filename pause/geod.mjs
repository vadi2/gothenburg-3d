// hashes of all static geometry near 4 places: node geoh.mjs <build> <quality> -> geoh-<b>-<q>.json
import {open} from './lib.mjs';import {writeFileSync} from 'node:fs';
const [,,b,q='standard']=process.argv,g=await open('builds/'+b,`quality=${q}&lang=en&t=13`,{width:320,height:200}),p=g.page,out={};
await p.evaluate(()=>{const P=WebGL2RenderingContext.prototype;for(const n of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'])P[n]=()=>{}});
for(const [n,x,z] of [['Avenyn',545,800],['Majorna',-1900,1700],['Centrum',0,0],['Orgryte',2400,1500]]){await p.evaluate(([x,z])=>__game.land(x,z),[x,z]);await p.waitForTimeout(25000);
 out[n]=await p.evaluate(()=>{const r=[],seen=new Set();const h=a=>{if(!a)return "gone";const u=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);let x=2166136261;for(let i=0;i<u.length;i++)x=Math.imul(x^u[i],16777619);return x>>>0};
  __game.ctx.scene.traverse(m=>{const g=m.geometry;if(!m.isMesh||m.isInstancedMesh||!g||seen.has(g)||!g.attributes.position)return;seen.add(g);const c=g.attributes.position.count;if(c<60||c>150000)return;
   const ix=g.index?.array,n=ix?ix.length:c,P=(g.attributes.position.data??g.attributes.position).array;if(!P)return;let x=2166136261;const u=new Uint32Array(P.buffer,P.byteOffset,P.byteLength/4),s=g.attributes.position.data?.stride??3;for(let i=0;i<n;i++){const v=(ix?ix[i]:i)*s;for(let k=0;k<3;k++)x=Math.imul(x^u[v+k],16777619)}
   const mean=name=>{const a=g.attributes[name];if(!a)return[];const o=[0,0,0],w=[0,0,0];for(let i=0;i<n;i+=1){const v=ix?ix[i]:i;[a.getX(v),a.getY(v),a.getZ(v)].forEach((c,k)=>{o[k]+=c;w[k]+=c*(i%97)})}return[...o,...w.map(q=>q/48)].map(q=>q/n)};
   const mp=mean('position'),b=g.attributes.position;let far=0;for(let i=0;i<n;i++){const v=ix?ix[i]:i;far=Math.max(far,Math.abs(b.getX(v))+Math.abs(b.getZ(v)))}r.push([(m.name||m.material?.name||m.parent?.name||'?')+' '+n+' '+Object.keys(g.attributes).sort().join('/'),mean('color'),mean('normal'),mp,far])});return r});
 console.log(n,out[n].length)}
writeFileSync(`geod-${b}-${q}.json`,JSON.stringify(out));console.log(g.errs.slice(0,3).join('\n'));await g.close();process.exit()
