import {open} from './lib.mjs';
const g=await open('builds/'+process.argv[2],`quality=standard&lang=en&t=19.25`,{width:640,height:360}),p=g.page;
await p.waitForFunction(()=>window.__game?.ready,null,{timeout:600000});
console.log(process.argv[2],'ready',await p.evaluate(()=>Math.round(__game.ctx.timings.ready)));process.exit();
