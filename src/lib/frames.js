import { STUDIO_FRAMES } from './asset-manifest';

let cache = null;
let progress = 0;
let liveFrames = [];
const subs = new Set();

export const frameSrc = (i) =>
  `${STUDIO_FRAMES.basePath}/ezgif-frame-${String(i).padStart(STUDIO_FRAMES.padLength, '0')}.jpg`;

/** Returns the live array of frames (populated progressively as images load). */
export function getFrames() {
  return liveFrames;
}

/** Preloads frames in 4 coarse-to-fine passes with retry so slow networks cover 0%-100% fast. */
export function loadFrames() {
  if (cache) return cache;
  const n = STUDIO_FRAMES.count;
  const order = [];
  const seen = new Set();
  for (const step of [12, 4, 2, 1]) {
    for (let i = 0; i < n; i += step) {
      if (!seen.has(i)) {
        seen.add(i);
        order.push(i);
      }
    }
  }
  const total = order.length;
  const imgs = new Array(n);
  liveFrames = imgs;
  let done = 0;
  let next = 0;
  const CONCURRENCY = 3;

  cache = new Promise((resolve) => {
    const storeBitmap = (idx, im) => {
      if (typeof createImageBitmap === 'function') {
        createImageBitmap(im)
          .then((bmp) => { imgs[idx] = bmp; })
          .catch(() => { imgs[idx] = im; })
          .finally(() => {
            done += 1;
            progress = done / total;
            subs.forEach((fn) => fn(progress, idx));
            if (done === total) resolve(imgs);
            else pump();
          });
      } else {
        imgs[idx] = im;
        done += 1;
        progress = done / total;
        subs.forEach((fn) => fn(progress, idx));
        if (done === total) resolve(imgs);
        else pump();
      }
    };
    const loadAt = (idx, attempt = 0) => {
      const im = new Image();
      im.decoding = 'async';
      im.onload = () => storeBitmap(idx, im);
      im.onerror = () => {
        if (attempt < 2) {
          setTimeout(() => loadAt(idx, attempt + 1), 600);
        } else {
          done += 1;
          progress = done / total;
          subs.forEach((fn) => fn(progress, idx));
          if (done === total) resolve(imgs);
          else pump();
        }
      };
      im.src = frameSrc(idx + 1);
    };
    const pump = () => {
      if (next >= total) return;
      loadAt(order[next++]);
    };
    for (let k = 0; k < Math.min(CONCURRENCY, total); k++) pump();
  });
  return cache;
}

export function onFrameProgress(fn) {
  subs.add(fn);
  fn(progress);
  return () => subs.delete(fn);
}
