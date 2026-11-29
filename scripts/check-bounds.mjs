import fs from 'fs';
import path from 'path';

const MODELS_DIR = 'D:/10 Pixels/public/assets/3d-models';
const models = [
  'Abstract chrome sculpture',
  'Camera lens 3D model',
  'Luxury sofa 3D model',
  'Octabox softbox 3D',
  'Product packaging',
  'Studio tripod 3D',
  'Typography 3D sculpture'
];

console.log('=== MODEL BOUNDING BOX DETAILS ===\n');

for (const m of models) {
  const p = path.join(MODELS_DIR, `${m}.gltf`);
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

  console.log(`MODEL: ${m}`);
  console.log(`  Min: [${minB.map(n => n.toFixed(2)).join(', ')}]`);
  console.log(`  Max: [${maxB.map(n => n.toFixed(2)).join(', ')}]`);
  console.log(`  Size: [${(maxB[0]-minB[0]).toFixed(2)}, ${(maxB[1]-minB[1]).toFixed(2)}, ${(maxB[2]-minB[2]).toFixed(2)}]`);
  console.log(`  Center: [${((minB[0]+maxB[0])/2).toFixed(2)}, ${((minB[1]+maxB[1])/2).toFixed(2)}, ${((minB[2]+maxB[2])/2).toFixed(2)}]`);
  console.log(`  Bottom Y offset to ground: ${(-minB[1]).toFixed(2)}\n`);
}
