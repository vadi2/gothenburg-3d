import fs from 'fs';const {buildings:B}=JSON.parse(fs.readFileSync('public/data/buildings.json'));
await import(process.cwd()+'/src/buildings/suburbs.js');
const {settleDistricts}=await import(process.cwd()+'/src/buildings/districts/index.js');settleDistricts(B,()=>0.5);
const C=B.map(b=>{const r=b.r[0],X=r.filter((_,k)=>k%2==0),Y=r.filter((_,k)=>k%2);return[(Math.min(...X)+Math.max(...X))/20,-(Math.min(...Y)+Math.max(...Y))/20]});
for(const f of ['haga','kommendantsangen','skanstorget','annedalSlabs','idegranen','pustervik','olivedal','handelshogskolan'])for(const m of fs.readFileSync(`src/buildings/districts/${f}.js`,'utf8').matchAll(/\[(-?[\d.]+), ([\d.]+), '(\w+)'/g)){const hit=[];C.forEach(([x,z],i)=>{if(Math.abs(x-m[1])<2&&Math.abs(z-m[2])<2)hit.push(B[i].look)});if(hit.length!==1||hit[0]!==m[3])console.log(f,m[0],hit.join())}
C.forEach(([x,z],i)=>{if(Math.abs(x+391)<4&&Math.abs(z-1533)<4)console.log('playground house still there',i)})
