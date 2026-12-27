// What draws the city: the name of the graphics card, or of the program that does its work where there is none.
import { t } from './i18n.js';

let name;
/** As the browser gives it, which may be masked or empty. From the game's own context, and asked once: the answer may take a while. */
export function cardName(renderer) {
  if (name === undefined) {
    const gl = renderer.getContext(), more = gl.getExtension('WEBGL_debug_renderer_info');
    name = gl.getParameter(more ? more.UNMASKED_RENDERER_WEBGL : gl.RENDERER) ?? '';
  }
  return name;
}

// Programs that draw with the processor. Only these: a weak card is a card, and a browser that hides the name is not accused of anything.
const SOFTWARE = /swiftshader|llvmpipe|softpipe|swrast|software rasterizer|microsoft basic render|apple software renderer/i;
const KNOWS = 'gothenburg3d.software';
const attempt = (fn) => { try { return fn(); } catch { return null; } }; // storage can be switched off

/** Where this browser has the switch, in the words of its own settings (December 2026). Safari and phones have none. */
function howTo() {
  const ua = navigator.userAgent, desktop = !/Android/.test(ua);
  if (desktop && /Firefox\//.test(ua)) return t('Open the settings and find Performance. Untick “Use recommended performance settings”, tick “Use hardware acceleration when available” and restart Firefox.');
  if (desktop && /Chrome\//.test(ua) && !/OPR\//.test(ua)) return t('Open the settings, then {page}. Switch on “Use graphics acceleration when available” and restart the browser.', { page: /Edg\//.test(ua) ? t('System and performance') : t('System') });
  return t('Look in the settings of your browser: hardware acceleration may be switched off.');
}

/**
 * Tells who has no graphics card at work that it will be slow, and how to change that. Resolves once they want to go on; they are not told again on this device.
 * Browsers driven by a program (navigator.webdriver) hear nothing: all our tests draw in software. tests/trouble.mjs takes that mark away to see the notice.
 */
export async function tellIfSoftware(renderer) {
  if (navigator.webdriver || !SOFTWARE.test(cardName(renderer)) || attempt(() => localStorage.getItem(KNOWS))) return;
  await window.__ask([t('Your browser is drawing without the graphics card, so this will be slow.'), `${howTo()} ${t('If it is on already, a newer driver for the graphics card may help.')}`], t('Continue anyway'));
  attempt(() => localStorage.setItem(KNOWS, '1'));
}
