// Reference only (not imported). Your original patch that replaced the wall text in tv_studio_4k.exr.
// The hero now uses the merged Christmas+TV environment, which does not contain that wall.
import * as THREE from 'three';
import { EXRLoader } from 'three/examples/jsm/loaders/EXRLoader.js';
import { STUDIO_ENVIRONMENTS } from './asset-manifest';

let cache = null;
let progress = 0;
const subs = new Set();

/**
 * Replaces the small existing wall text on the blue studio backdrop in tv_studio_4k.exr
 * with the 10PIXELS favicon mark in muted champagne with a soft shadow.
 */
async function patchTvStudioWall(tex) {
  const { data, width: w, height: h } = tex.image || {};
  if (!data || w < 4096 || h < 2048) return;

  const { fromHalfFloat: fromHF, toHalfFloat: toHF } = THREE.DataUtils;
  const idx = (x, y) => ((h - 1 - y) * w + x) * 4;

  // 1. Cleanly erase "UA: СУМИ" on the blue backdrop (x: 1320..1445, y: 1030..1085)
  const xMin = 1320, xMax = 1445, yMin = 1030, yMax = 1085;
  for (let y = yMin; y <= yMax; y++) {
    for (let x = xMin; x <= xMax; x++) {
      const i = idx(x, y);
      const iTop = idx(x, yMin - 4);
      const iBot = idx(x, yMax + 4);
      const ty = (y - yMin) / (yMax - yMin);
      const fx = Math.min(1, Math.min(x - xMin, xMax - x) / 6);
      const fy = Math.min(1, Math.min(y - yMin, yMax - y) / 6);
      const alpha = fx * fy;
      for (let c = 0; c < 3; c++) {
        const clean = fromHF(data[iTop + c]) * (1 - ty) + fromHF(data[iBot + c]) * ty;
        data[i + c] = toHF(fromHF(data[i + c]) * (1 - alpha) + clean * alpha);
      }
    }
  }

  // 2. Composite /10pixels Favicon.png in muted champagne with soft blurred shadow
  try {
    const img = await new Promise((res, rej) => {
      const im = new Image();
      im.onload = () => res(im);
      im.onerror = rej;
      im.src = '/10pixels Favicon.png';
    });

    const size = 56;
    const pad = 12;
    const sw = size + pad * 2;
    const sh = size + pad * 2;

    const sCanvas = document.createElement('canvas');
    sCanvas.width = sw;
    sCanvas.height = sh;
    const sCtx = sCanvas.getContext('2d');
    sCtx.filter = 'blur(3px)';
    sCtx.drawImage(img, pad + 1, pad + 3, size, size);
    const sPx = sCtx.getImageData(0, 0, sw, sh).data;

    const lCanvas = document.createElement('canvas');
    lCanvas.width = size;
    lCanvas.height = size;
    const lCtx = lCanvas.getContext('2d');
    lCtx.drawImage(img, 0, 0, size, size);
    const lPx = lCanvas.getImageData(0, 0, size, size).data;

    const ox = 1354, oy = 1028;

    for (let y = 0; y < sh; y++) {
      for (let x = 0; x < sw; x++) {
        const a = sPx[(y * sw + x) * 4 + 3] / 255;
        if (a < 0.01) continue;
        const di = idx(ox - pad + x, oy - pad + y);
        const shade = 1 - a * 0.35;
        data[di] = toHF(fromHF(data[di]) * shade);
        data[di + 1] = toHF(fromHF(data[di + 1]) * shade);
        data[di + 2] = toHF(fromHF(data[di + 2]) * shade);
      }
    }

    for (let y = 0; y < size; y++) {
      const sheen = 1.06 - (y / size) * 0.12;
      for (let x = 0; x < size; x++) {
        const a = lPx[(y * size + x) * 4 + 3] / 255;
        if (a < 0.02) continue;
        const di = idx(ox + x, oy + y);
        data[di] = toHF(fromHF(data[di]) * (1 - a) + 0.42 * sheen * a);
        data[di + 1] = toHF(fromHF(data[di + 1]) * (1 - a) + 0.35 * sheen * a);
        data[di + 2] = toHF(fromHF(data[di + 2]) * (1 - a) + 0.24 * sheen * a);
      }
    }
  } catch {
    // Fallback: clean blue backdrop
  }
  tex.needsUpdate = true;
}

/** Loads the 4K TV/Film studio EXR once as an equirectangular panorama texture. */
export function loadPanorama() {
  if (cache) return cache;
  cache = new Promise((resolve) => {
    new EXRLoader().setDataType(THREE.HalfFloatType).load(
      STUDIO_ENVIRONMENTS.reference.path,
      async (tex) => {
        await patchTvStudioWall(tex);
        tex.mapping = THREE.EquirectangularReflectionMapping;
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.generateMipmaps = false;
        progress = 1;
        subs.forEach((fn) => fn(1));
        resolve(tex);
      },
      (e) => {
        if (e.lengthComputable) {
          progress = e.loaded / e.total;
          subs.forEach((fn) => fn(progress));
        }
      },
      () => resolve(null)
    );
  });
  return cache;
}

export function onPanoramaProgress(fn) {
  subs.add(fn);
  fn(progress);
  return () => subs.delete(fn);
}
