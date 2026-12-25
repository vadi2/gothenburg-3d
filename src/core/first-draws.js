// The first time that anything is drawn with a shader, the graphics driver really builds it, and the first time a texture is
// drawn it is copied to the card. All of that at once, in the first picture, takes a second or a few (with software
// drawing half a minute), in which the loading screen stands still. But the graphics side works beside the page: so
// while the page builds the city, it gets the first draws bit by bit, unseen. Only of what is in view, and not the shapes:
// three.js copies all of those in view with each picture, drawn or not.
import * as THREE from 'three';

const EVERY = 700; // ms of building between two of these
const MOST = 8;    // new kinds of things in one of them

/**
 * Something to draw on that nobody sees. Not the canvas: the browser would show it, and the page would wait until all of it is drawn.
 * A picture as post.js draws into: the same shaders as for the canvas, and smoothed edges like there.
 */
export function scrapPaper(width, height) {
  const paper = new THREE.WebGLRenderTarget(width, height, { samples: 4, colorSpace: THREE.SRGBColorSpace });
  paper.isXRRenderTarget = true;
  paper.texture.internalFormat = 'RGBA8';
  return paper;
}

export function firstDraws(ctx) {
  const { renderer, scene, camera } = ctx;
  const met = new Set();
  const paper = scrapPaper(320, 180);
  let last = 0, failed = false;
  const kind = (m, o) => [m.id, m.side, m.alphaTest > 0, !!m.map, !!o.isInstancedMesh, !!o.instanceColor, !!o.isSkinnedMesh, o.geometry.attributes.color?.itemSize].join();

  /** The next picture draws the shadows anew: three.js does so only when asked, and here only a few things are drawn into them. */
  const askShadows = () => scene.traverse((o) => { if (o.isLight && o.castShadow) o.shadow.needsUpdate = true; });

  /** A picture of nothing but up to MOST things in view, or shadows, of a kind that has not been drawn before. Returns how many: 0 when none is left. */
  function some() {
    const draw = renderer.renderBufferDirect;
    let fresh = 0;
    renderer.renderBufferDirect = function (camera, scene, geometry, material, object, group) {
      const k = kind(material, object);
      if (met.has(k) || fresh >= MOST) return;
      met.add(k);
      fresh++;
      draw.call(this, camera, scene, geometry, material, object, group);
    };
    renderer.setRenderTarget(paper);
    askShadows();
    try {
      renderer.render(scene, camera);
    } finally {
      renderer.renderBufferDirect = draw;
      renderer.setRenderTarget(null);
      ctx._drawn?.();
    }
    ctx.stats.firstDraws = met.size;
    return fresh;
  }

  return {
    /** Call often while the city is being built. It only saves time, so something half built that cannot be drawn yet does not stop the start. */
    meanwhile() {
      if (failed || performance.now() - last < EVERY) return;
      try { some(); } catch (err) { failed = true; ctx._report('first draws', err); }
      last = performance.now();
    },
    some,
    /** Waits until the graphics side has done all of it. */
    finish() { renderer.readRenderTargetPixels(paper, 0, 0, 1, 1, new Uint8Array(4)); },
    done() {
      paper.dispose();
      askShadows();
    },
  };
}
