// For a fault that shows only on somebody's phone: open the game there with ?look=... and see which part of the look it is.
//   ?look=nophoto    without the photographed materials (materials.js)
//   ?look=norelief   with their colours, but flat: no light on their grain
//   ?look=noshade    without the sun's shadows
//   ?look=report     writes on the picture what the graphics card did with the photos
// Several together: ?look=noshade,report
const asked = new Set((globalThis.location ? new URLSearchParams(location.search).get('look') ?? '' : '').split(','));
export const look = (what) => asked.has(what);

const facts = {};
let sheet = null;
/** Adds to what ?look=report shows. Names and numbers for whoever repairs it, so they are not translated. */
export function report(more) {
  if (!look('report')) return;
  Object.assign(facts, more);
  if (!sheet) {
    sheet = document.body.appendChild(document.createElement('pre'));
    sheet.style.cssText = 'position:fixed;left:0;bottom:0;z-index:99;margin:0;padding:8px;max-width:100vw;box-sizing:border-box;white-space:pre-wrap;font:12px monospace;color:#fff;background:#000c;pointer-events:none';
  }
  sheet.textContent = Object.entries(facts).map(([name, value]) => `${name}: ${value}`).join('\n');
}
