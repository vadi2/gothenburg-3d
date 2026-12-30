import {open} from './city.mjs';
const P='/tmp/claude-0/s/598194872503/scratchpad';
const c=await open(`${P}/wdist26`,4658,{q:'standard',t:14,x:-3577,z:2690,w:400,h:225});
console.log(await c.p.evaluate(()=>{const k=window.__game.ctx,o=[];for(const [a,b,c,d] of [[-3581,2688,-3591,2674],[-3576,2684,-3584,2671],[-3586,2692,-3596,2679],[-3572,2681,-3579,2668]]){const r=[];for(let i=0;i<=8;i++){const x=a+(c-a)*i/8,z=b+(d-b)*i/8;r.push([+x.toFixed(1),+z.toFixed(1),+k.heightAt(x,z).toFixed(2)].join())}o.push(r.join('  '))}return o.join('\n')}));await c.close();
