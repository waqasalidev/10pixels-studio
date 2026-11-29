import fs from 'fs';
import path from 'path';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const MODELS_DIR = 'D:/10 Pixels/public/assets/3d-models';
const models = [
  { name: 'Studio tripod 3D', bin: 'Studio tripod 3D.bin' },
  { name: 'Camera lens 3D model', bin: 'Camera lens 3D model.bin' },
  { name: 'Luxury sofa 3D model', bin: 'Luxury sofa 3D model.bin' },
  { name: 'Octabox softbox 3D', bin: 'Octabox softbox 3D.bin' },
  { name: 'Product packaging', bin: 'Product packaging .bin' },
  { name: 'Abstract chrome sculpture', bin: 'Abstract chrome sculpture.bin' },
  { name: 'Typography 3D sculpture', bin: 'Typography 3D sculpture.bin' }
];

console.log('=== THREE.JS COMPUTED WORLD BOUNDING BOXES ===\n');

for (const m of models) {
  const gltfPath = path.join(MODELS_DIR, `${m.name}.gltf`);
  const binPath = path.join(MODELS_DIR, m.bin);

  const gltfText = fs.readFileSync(gltfPath, 'utf8');
  const binBuf = fs.readFileSync(binPath);
  const binArrayBuffer = binBuf.buffer.slice(binBuf.byteOffset, binBuf.byteOffset + binBuf.byteLength);

  const loader = new GLTFLoader();
  
  // Custom manager that serves the binary buffer directly
  loader.parse(gltfText, '', (gltf) => {
    // Manually link the buffer to avoid network fetch in node
    const scene = gltf.scene;
    scene.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(scene);
    const center = new THREE.Vector3();
    box.getCenter(center);
    const size = new THREE.Vector3();
    box.getSize(size);

    console.log(`MODEL: ${m.name}`);
    console.log(`  Box Min: [${box.min.x.toFixed(2)}, ${box.min.y.toFixed(2)}, ${box.min.z.toFixed(2)}]`);
    console.log(`  Box Max: [${box.max.x.toFixed(2)}, ${box.max.y.toFixed(2)}, ${box.max.z.toFixed(2)}]`);
    console.log(`  Center:  [${center.x.toFixed(2)}, ${center.y.toFixed(2)}, ${center.z.toFixed(2)}]`);
    console.log(`  Size:    [${size.x.toFixed(2)}, ${size.y.toFixed(2)}, ${size.z.toFixed(2)}]\n`);
  }, (err) => {
    console.error(`Error parsing ${m.name}:`, err);
  });
}
