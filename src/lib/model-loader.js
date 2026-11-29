import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { STUDIO_MODELS } from './asset-manifest';

/**
 * Creates a configured Three.js LoadingManager for 10PIXELS 3D models.
 * Automatically resolves the internal "scene.bin" reference and "textures/..."
 * relative paths without mutating or breaking original assets.
 *
 * @param {string} modelKey - Key from STUDIO_MODELS
 * @returns {THREE.LoadingManager}
 */
export function createStudioLoadingManager(modelKey) {
  const model = STUDIO_MODELS[modelKey];
  const manager = new THREE.LoadingManager();

  manager.setURLModifier((url) => {
    const decodedUrl = decodeURIComponent(url);

    // Intercept BIN buffer request
    if (decodedUrl.includes('scene.bin')) {
      if (model && model.bin) {
        return model.bin;
      }
    }

    // Intercept relative textures/... request
    if (decodedUrl.includes('/textures/') || decodedUrl.includes('textures/')) {
      const cleanPath = decodedUrl.replace(/\\/g, '/');
      const filename = cleanPath.substring(cleanPath.lastIndexOf('/') + 1);
      if (model && model.textureDir) {
        return `${model.textureDir}/${filename}`;
      }
    }

    return url;
  });

  return manager;
}

const modelCache = new Map();

/**
 * Loads a 10PIXELS studio model with automatic path resolution and in-memory promise caching.
 *
 * @param {string} modelKey
 * @param {Function} [onProgress]
 * @returns {Promise<import('three/examples/jsm/loaders/GLTFLoader.js').GLTF>}
 */
export function loadStudioModel(modelKey, onProgress) {
  const model = STUDIO_MODELS[modelKey];
  if (!model) {
    return Promise.reject(new Error(`Model key "${modelKey}" not found in STUDIO_MODELS.`));
  }

  if (modelCache.has(modelKey)) {
    return modelCache.get(modelKey);
  }

  const manager = createStudioLoadingManager(modelKey);
  const loader = new GLTFLoader(manager);

  const promise = new Promise((resolve, reject) => {
    loader.load(
      model.gltf,
      (gltf) => {
        if (model.recommendedScale) {
          gltf.scene.userData.recommendedScale = model.recommendedScale;
          gltf.scene.userData.rawDimensions = model.rawDimensions;
          gltf.scene.userData.modelManifest = model;
        }
        resolve(gltf);
      },
      onProgress,
      (err) => {
        modelCache.delete(modelKey);
        reject(err);
      }
    );
  });

  modelCache.set(modelKey, promise);
  return promise;
}

const PREFETCH_KEYS = ['luxurySofa', 'studioTripod', 'cameraLens', 'octaboxSoftbox'];
let prefetched = false;

/** Pre-warms the studio 3D models in the background before the user reaches #studio. */
export function prefetchStudioModels() {
  if (prefetched) return;
  prefetched = true;
  PREFETCH_KEYS.forEach((key) => {
    loadStudioModel(key).catch(() => {});
  });
}
