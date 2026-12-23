// Turns the two pictures of a material into the texels the shader reads. Runs in a worker, or on the main thread
// where a browser has no canvas for workers.

async function read(url) {
  const res = await fetch(url, { priority: 'low' });
  // A server may answer a wrong address with its start page.
  if (!res.ok || res.headers.get('content-type')?.startsWith('text/html')) throw new Error(`${url}: not found (${res.status})`);
  const picture = await createImageBitmap(await res.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), { width, height } = picture;
  const canvas = typeof OffscreenCanvas === 'undefined' ? Object.assign(document.createElement('canvas'), { width, height }) : new OffscreenCanvas(width, height);
  const c = canvas.getContext('2d', { willReadFrequently: true });
  c.drawImage(picture, 0, 0);
  picture.close();
  return c.getImageData(0, 0, width, height).data;
}

/**
 * colour: RGBA, the colour divided by its mean. relief: RGBA = tilt across, tilt up, occlusion, roughness. Bottom row first.
 * The relief is stored as grey planes below each other: WebP keeps grey sharp, but halves the resolution of colour.
 */
export async function unpackMaterial({ urls, px, planes }) {
  const [from, grey] = await Promise.all(urls.map(read)), n = px * px;
  if (from.length !== 4 * n || grey.length !== 4 * n * planes) throw new Error(`${urls[0]}: not ${px} px`);
  const colour = new Uint8Array(4 * n), relief = new Uint8Array(4 * n);
  let sum = 0;
  for (let y = 0, o = 0; y < px; y++) for (let x = 0; x < px; x++, o += 4) {
    const i = (px - 1 - y) * px + x;
    colour[o] = from[4 * i]; colour[o + 1] = from[4 * i + 1]; colour[o + 2] = from[4 * i + 2]; colour[o + 3] = 255;
    relief[o] = grey[4 * i]; relief[o + 1] = grey[4 * (i + n)]; relief[o + 2] = grey[4 * (i + 2 * n)];
    relief[o + 3] = planes > 3 ? grey[4 * (i + 3 * n)] : 217;
    sum += relief[o];
  }
  // A few browsers hand out noise or white instead of pixels, against tracking. On average a surface does not tilt.
  if (Math.abs(sum / n - 127.5) > 16) throw new Error('this browser does not let the game read pictures');
  return { colour, relief };
}
