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

/** Preloads even frames first for instant scrubbing, then odd frames so all frames load. */
export function loadFrames() {
  if (cache) return cache;
  const n = STUDIO_FRAMES.count;
  const order = [];
  for (let i = 0; i < n; i += 2) order.push(i);
  for (let i = 1; i < n; i += 2) order.push(i);
  const total = order.length;
  const imgs = new Array(n);
  liveFrames = imgs;
  let done = 0;
  let next = 0;
  const CONCURRENCY = 4;

  cache = new Promise((resolve) => {
    const pump = () => {
      if (next >= total) {
        if (done === total) resolve(imgs);
        return;
      }
      const idx = order[next++];
      const im = new Image();
      im.decoding = 'async';
      im.onload = im.onerror = () => {
        imgs[idx] = im;
        done += 1;
        progress = done / total;
        subs.forEach((fn) => fn(progress, idx));
        if (done === total) resolve(imgs);
        else pump();
      };
      im.src = frameSrc(idx + 1);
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
