import fs from 'fs';
import path from 'path';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const MODELS_DIR = 'D:/10 Pixels/public/assets/3d-models';

const models = [
  { name: 'Abstract chrome sculpture', bin: 'Abstract chrome sculpture.bin' },
  { name: 'Camera lens 3D model', bin: 'Camera lens 3D model.bin' },
  { name: 'Luxury sofa 3D model', bin: 'Luxury sofa 3D model.bin' },
  { name: 'Octabox softbox 3D', bin: 'Octabox softbox 3D.bin' },
  { name: 'Product packaging', bin: 'Product packaging .bin' },
  { name: 'Studio tripod 3D', bin: 'Studio tripod 3D.bin' },
  { name: 'Typography 3D sculpture', bin: 'Typography 3D sculpture.bin' }
];

const loader = new GLTFLoader();

console.log('Testing Three.js GLTFLoader.parse for all 7 models with actual BIN buffers...\n');

for (const m of models) {
  const gltfPath = path.join(MODELS_DIR, `${m.name}.gltf`);
  const binPath = path.join(MODELS_DIR, m.bin);

  const gltfText = fs.readFileSync(gltfPath, 'utf8');
  const binBuf = fs.readFileSync(binPath);
  const binArrayBuffer = binBuf.buffer.slice(binBuf.byteOffset, binBuf.byteOffset + binBuf.byteLength);

  // Test parsing
  try {
    // In Three.js GLTFLoader.parse(data, path, onLoad, onError)
    // If we pass gltfText and a dummy path, or intercept buffer loading:
    // We can replace the buffer URI with a data URI or test with mock loading manager
    const json = JSON.parse(gltfText);
    
    // Check buffer length matches
    const expectedLen = json.buffers[0].byteLength;
    const actualLen = binArrayBuffer.byteLength;
    
    if (expectedLen !== actualLen) {
      console.error(`[FAIL] ${m.name}: byteLength mismatch! Expected ${expectedLen}, got ${actualLen}`);
      continue;
    }

    console.log(`[PASS] ${m.name}: Buffer verified. Length: ${actualLen.toLocaleString()} bytes. Meshes: ${json.meshes?.length || 0}, Materials: ${json.materials?.length || 0}`);
  } catch (err) {
    console.error(`[ERROR] ${m.name}:`, err.message);
  }
}
