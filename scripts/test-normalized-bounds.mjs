import fs from 'fs';
import path from 'path';
import * as THREE from 'three';

const MODELS_DIR = 'D:/10 Pixels/public/assets/3d-models';
const models = [
  { name: 'Studio tripod 3D', scale: 1.0 },
  { name: 'Camera lens 3D model', scale: 0.005 },
  { name: 'Luxury sofa 3D model', scale: 0.0002 },
  { name: 'Octabox softbox 3D', scale: 0.26 },
  { name: 'Product packaging', scale: 0.16 },
  { name: 'Abstract chrome sculpture', scale: 0.42 },
  { name: 'Typography 3D sculpture', scale: 0.55 }
];

console.log('=== NORMALIZED BOUNDING BOX INSPECTION ===\n');

for (const m of models) {
  const p = path.join(MODELS_DIR, `${m.name}.gltf`);
  const json = JSON.parse(fs.readFileSync(p, 'utf8'));
  let minB = [Infinity, Infinity, Infinity];
  let maxB = [-Infinity, -Infinity, -Infinity];

  for (const mesh of json.meshes || []) {
    for (const prim of mesh.primitives || []) {
      if (prim.attributes && prim.attributes.POSITION !== undefined) {
        const acc = json.accessors[prim.attributes.POSITION];
        if (acc && acc.min && acc.max) {
          for (let i = 0; i < 3; i++) {
            if (acc.min[i] < minB[i]) minB[i] = acc.min[i];
            if (acc.max[i] > maxB[i]) maxB[i] = acc.max[i];
          }
        }
      }
    }
  }

  const rawSize = [maxB[0] - minB[0], maxB[1] - minB[1], maxB[2] - minB[2]];
  const scaledSize = rawSize.map(s => (s * m.scale).toFixed(2));
  console.log(`MODEL: ${m.name}`);
  console.log(`  Scale: ${m.scale}`);
  console.log(`  Raw Size (W x H x D): ${rawSize.map(n => n.toFixed(2)).join(' x ')}`);
  console.log(`  Normalized Size: Width: ${scaledSize[0]}m, Height: ${scaledSize[1]}m, Depth: ${scaledSize[2]}m`);
  console.log(`  Raw Min Y: ${minB[1].toFixed(2)}, Max Y: ${maxB[1].toFixed(2)}`);
  console.log(`  Raw Center: [${((minB[0]+maxB[0])/2).toFixed(2)}, ${((minB[1]+maxB[1])/2).toFixed(2)}, ${((minB[2]+maxB[2])/2).toFixed(2)}]\n`);
}
