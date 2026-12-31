import {open} from './lib.mjs';
const g=await open('builds/'+process.argv[2],'quality=standard&t=19.25&lang=en'),p=g.page;
const r=await p.evaluate(()=>{
const own=a=>{const w=a?.data??a;return !w||Object.getOwnPropertyDescriptor(w,'array')?.get?null:w.array};
const R={},bufs=new Map(),seen=new Set();const add=(k,n,m)=>{const x=R[k]??=[0,0,0];x[0]++;x[1]+=n;x[2]+=m};
const all=[];__game.ctx.scene.traverse(o=>{const ge=o.geometry;if(!ge||seen.has(ge))return;seen.add(ge);for(const[k,a]of[...Object.entries(ge.attributes),['index',ge.index]]){if(!a)continue;const w=a.data??a,v=own(a);if(!v||seen.has(w))continue;seen.add(w);all.push([k,a,w,v,o]);bufs.set(v.buffer,(bufs.get(v.buffer)??0)+1)}});
let shared=0,few=0,dyn=0;
for(const[k,a,w,v,o]of all){const b=v.byteLength;if(b<16384){few+=b;continue}if(v.byteLength!==v.buffer.byteLength||bufs.get(v.buffer)>1){shared+=b;continue}if(w.version||w.usage!==35044||a.isInstancedBufferAttribute){dyn+=b;continue}
 if(k==='position'&&v instanceof Float32Array&&!a.data){const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let i=0;i<v.length;i++){const c=i%3;if(v[i]<lo[c])lo[c]=v[i];if(v[i]>hi[c])hi[c]=v[i]}const s=Math.max(...hi.map((h,i)=>h-lo[i]));add('position '+(s<130?'<130':s<520?'<520':s<2100?'<2100':'more'),b,s<2100?b/3:0)}
 else if(k==='index'){let m=0,q=0;for(const x of v){const d=Math.abs(x-q);if(d>m)m=d;q=x}const s=m<128?1:m<32768?2:4;let big=0;q=0;for(const x of v){if(Math.abs(x-q)>127)big++;q=x}add('index '+v.constructor.name+' step '+s,b,b-v.length*s);add('index esc '+v.constructor.name,b,b-(v.length+big*4))}
 else if((a.data?.stride??a.itemSize)===4){let same=true;for(let i=7;i<v.length;i+=4)if(v[i]!==v[3]){same=false;break}add('four '+k+' '+v.constructor.name+' '+same,b,same?b/4:0)}
 else add('rest',b,0)}
return{R,shared,few,dyn}});
const M=x=>(x/2**20).toFixed(1);for(const[k,x]of Object.entries(r.R).sort((a,b)=>b[1][1]-a[1][1]))console.log(k,x[0],M(x[1]),'saves',M(x[2]));console.log('shared buffer',M(r.shared),'small',M(r.few),'changing',M(r.dyn));await g.close();process.exit()
