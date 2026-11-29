import fs from 'fs';
import path from 'path';

const p = 'D:/10 Pixels/public/assets/3d-models/Studio tripod 3D.gltf';
const json = JSON.parse(fs.readFileSync(p, 'utf8'));

console.log('Nodes in Studio tripod 3D.gltf:');
json.nodes.forEach((node, i) => {
  console.log(`Node ${i} ("${node.name}"):`);
  if (node.translation) console.log('  translation:', node.translation);
  if (node.rotation) console.log('  rotation:', node.rotation);
  if (node.scale) console.log('  scale:', node.scale);
  if (node.matrix) console.log('  matrix:', node.matrix);
  if (node.children) console.log('  children:', node.children);
});
