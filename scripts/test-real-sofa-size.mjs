import fs from 'fs';
import path from 'path';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const MODELS_DIR = 'D:/10 Pixels/public/assets/3d-models';
const gltfPath = path.join(MODELS_DIR, 'Luxury sofa 3D model.gltf');
const binPath = path.join(MODELS_DIR, 'Luxury sofa 3D model.bin');

const gltfText = fs.readFileSync(gltfPath, 'utf8');
const binBuf = fs.readFileSync(binPath);

// In Node, we can mock fetch or data URI for the bin
const base64Bin = binBuf.toString('base64');
const dataUri = `data:application/octet-stream;base64,${base64Bin}`;
const patchedJson = JSON.parse(gltfText);
patchedJson.buffers[0].uri = dataUri;

// Replace texture URIs with 1x1 transparent png data URIs so node doesn't complain
const dummyPng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
if (patchedJson.images) {
  patchedJson.images.forEach(img => img.uri = dummyPng);
}

const loader = new GLTFLoader();
loader.parse(JSON.stringify(patchedJson), '', (gltf) => {
  const scene = gltf.scene;
  scene.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(scene);
  const size = new THREE.Vector3();
  box.getSize(size);
  console.log('Real world size of gltf.scene with internal matrix applied:');
  console.log(`  Size: [${size.x.toFixed(2)}, ${size.y.toFixed(2)}, ${size.z.toFixed(2)}]`);
  console.log(`  Min:  [${box.min.x.toFixed(2)}, ${box.min.y.toFixed(2)}, ${box.min.z.toFixed(2)}]`);
  console.log(`  Max:  [${box.max.x.toFixed(2)}, ${box.max.y.toFixed(2)}, ${box.max.z.toFixed(2)}]`);
});
