process.chdir(process.argv[2]);const w=process.argv[2];globalThis.location ??= { search: '', href: 'http://localhost/' };
const {readFileSync}=await import('node:fs');const {terrainField}=await import(w+'/src/core/terrain-mesh.js');const {inflate}=await import(w+'/src/core/unpack.js');
const packed=n=>{const b=readFileSync(`public/data/${n}`);return inflate(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))};
const {heightAt}=terrainField(JSON.parse(readFileSync('public/data/terrain.json')),await packed('terrain.bin'),await packed('terrain-fine.bin'));
for(let i=3;i<process.argv.length;i+=2)console.log(process.argv[i],process.argv[i+1],heightAt(+process.argv[i],+process.argv[i+1]).toFixed(2));
