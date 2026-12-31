// how long unfolding takes at landings: node unfoldms.mjs <build>
import {open} from './lib.mjs';
const [,,b]=process.argv;const g=await open('builds/'+b,`quality=standard&lang=en`,{width:640,height:360}),p=g.page;
await p.evaluate(()=>{const P=WebGL2RenderingContext.prototype;for(const n of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'])P[n]=()=>{};
 window.__u={frame:0,n:0,mb:0,ms:0,up:0,upmb:0,rows:[]};const U=__u;
 // wrap the getters of all waiting attributes
 const seen=new Set();let waiting=0,mb=0;
 __game.ctx.scene.traverse(o=>{const ge=o.geometry;if(!ge)return;for(const a of [ge.index,...Object.values(ge.attributes)]){const w=a?.data??a;if(!w||seen.has(w))continue;seen.add(w);const d=Object.getOwnPropertyDescriptor(w,'array');if(!d?.get||!String(d.get).includes('??'))continue;waiting++;
  Object.defineProperty(w,'array',{configurable:true,enumerable:true,set:d.set,get(){const t=performance.now(),v=d.get.call(w);const e=performance.now()-t;U.n++;U.ms+=e;if(!__u.spare)U.late=(U.late||0)+e;U.mb+=v.byteLength/2**20;return v}})}});
 U.waiting=waiting;
 const bd=P.bufferData;P.bufferData=function(t,a,...r){const s=performance.now();const x=bd.call(this,t,a,...r);U.up+=performance.now()-s;U.upmb+=(a?.byteLength??0)/2**20;return x};
 const sp=__game.ctx.spare;__game.ctx.spare=(...a)=>{U.spare=true;try{return sp.apply(__game.ctx,a)}finally{U.spare=false}};const f=()=>{if(U.n||U.upmb>1)U.rows.push([__game.ctx.mode+(__game.ctx.loading.active?'*':''),U.n,+U.mb.toFixed(1),+U.ms.toFixed(1),+U.upmb.toFixed(1),+U.up.toFixed(1)]);U.n=U.mb=U.ms=U.up=U.upmb=0;requestAnimationFrame(f)};f()});
console.log('waiting',await p.evaluate(()=>__u.waiting));
for(const [n,x,z] of [['Avenyn',545,800],['Haga',-620,966],['Lindholmen',-1500,-700],['Hogsbo',-1700,3300]]){await p.evaluate(([x,z])=>{__u.rows=[];__game.ctx.land(x,z)},[x,z]);await p.waitForTimeout(25000);
 const r=await p.evaluate(()=>__u.rows);console.log(n,'mode, arrays, MB, ms | upload MB, ms');for(const x of r.filter(x=>x[3]>4||x[5]>4))console.log('  ',x.join(' '));console.log('  in the frame that draws, ms',await p.evaluate(()=>{const l=__u.late;__u.late=0;return l}),'  total',[1,2,3,4,5].map(i=>r.reduce((a,b)=>a+b[i],0).toFixed(0)).join(' '));
 await p.keyboard.press('KeyF');await p.waitForTimeout(4000)}
console.log('errors',await p.evaluate(()=>__game.errors),g.errs);await g.close();process.exit()
