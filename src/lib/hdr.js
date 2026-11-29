import * as THREE from 'three';
import { EXRLoader } from 'three/examples/jsm/loaders/EXRLoader.js';
import { STUDIO_ENVIRONMENTS } from './asset-manifest';

let cache = null;
let progress = 0;
const subs = new Set();

/** Loads the merged studio EXR (Christmas 06 + TV-studio cameras) once, as an equirectangular panorama. */
export function loadPanorama() {
  if (cache) return cache;
  cache = new Promise((resolve) => {
    new EXRLoader().setDataType(THREE.HalfFloatType).load(
      STUDIO_ENVIRONMENTS.primary.path,
      (tex) => {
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
