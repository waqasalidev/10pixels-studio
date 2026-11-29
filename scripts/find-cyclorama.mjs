import fs from 'fs';
import path from 'path';

const p = 'D:/10 Pixels/public/assets/3d-models/Product packaging.gltf';
const json = JSON.parse(fs.readFileSync(p, 'utf8'));

console.log('Meshes dimensions in Product packaging.gltf:');
json.meshes.forEach((mesh, i) => {
  for (const prim of mesh.primitives || []) {
    if (prim.attributes && prim.attributes.POSITION !== undefined) {
      const acc = json.accessors[prim.attributes.POSITION];
      if (acc && acc.min && acc.max) {
        const sx = acc.max[0] - acc.min[0];
        const sy = acc.max[1] - acc.min[1];
        const sz = acc.max[2] - acc.min[2];
        if (sx > 1.5 || sy > 1.5 || sz > 1.5) {
          console.log(`Large Mesh ${i} (${mesh.name}): size = [${sx.toFixed(2)}, ${sy.toFixed(2)}, ${sz.toFixed(2)}]`);
        }
      }
    }
  }
});
