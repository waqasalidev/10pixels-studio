import { STUDIO_FRAMES } from './asset-manifest';

let cache = null;
let progress = 0;
const subs = new Set();

export const frameSrc = (i) =>
  `${STUDIO_FRAMES.basePath}/ezgif-frame-${String(i).padStart(STUDIO_FRAMES.padLength, '0')}.jpg`;

/** Preloads the scroll sequence in controlled batches so the main thread stays responsive. */
export function loadFrames() {
  if (cache) return cache;
  const n = STUDIO_FRAMES.count;
  const imgs = new Array(n);
  let done = 0;
  let next = 0;
  const CONCURRENCY = 3;

  cache = new Promise((resolve) => {
    const pump = () => {
      if (next >= n) {
        if (done === n) resolve(imgs);
        return;
      }
      const idx = next++;
      const im = new Image();
      im.decoding = 'async';
      im.onload = im.onerror = () => {
        done += 1;
        progress = done / n;
        subs.forEach((fn) => fn(progress));
        if (done === n) resolve(imgs);
        else pump();
      };
      im.src = frameSrc(idx + 1);
      imgs[idx] = im;
    };
    for (let k = 0; k < Math.min(CONCURRENCY, n); k++) pump();
  });
  return cache;
}

export function onFrameProgress(fn) {
  subs.add(fn);
  fn(progress);
  return () => subs.delete(fn);
}
