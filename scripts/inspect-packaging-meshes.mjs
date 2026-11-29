import fs from 'fs';
import path from 'path';

const p = 'D:/10 Pixels/public/assets/3d-models/Product packaging.gltf';
const json = JSON.parse(fs.readFileSync(p, 'utf8'));

console.log('Meshes in Product packaging.gltf:');
json.meshes.forEach((mesh, i) => {
  console.log(`Mesh ${i}: "${mesh.name}"`);
});

console.log('\nNodes:');
json.nodes.forEach((node, i) => {
  if (node.mesh !== undefined) {
    console.log(`Node ${i}: "${node.name}" -> Mesh ${node.mesh}`);
  }
});
