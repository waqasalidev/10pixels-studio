import fs from 'fs';
import path from 'path';
import * as THREE from 'three';

// Let's inspect the raw accessors of Luxury sofa
const p = 'D:/10 Pixels/public/assets/3d-models/Luxury sofa 3D model.gltf';
const json = JSON.parse(fs.readFileSync(p, 'utf8'));

console.log('Nodes in Luxury sofa 3D model:');
json.nodes.forEach((n, i) => {
  console.log(`Node ${i} "${n.name}": mesh=${n.mesh}, translation=${JSON.stringify(n.translation)}, matrix=${JSON.stringify(n.matrix ? n.matrix.slice(12, 16) : null)}`);
});
