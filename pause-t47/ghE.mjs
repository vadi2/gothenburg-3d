import {T} from './r28/libE.mjs';
for(const a of process.argv.slice(2)){const [x,z]=a.split(',').map(Number);console.log(a,T.heightAt(x,z).toFixed(2))}
