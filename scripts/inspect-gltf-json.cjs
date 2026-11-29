const fs = require('fs');
const path = require('path');

const models = [
  'Camera lens 3D model',
  'Octabox softbox 3D',
  'Studio tripod 3D',
  'Luxury sofa 3D model',
  'Product packaging'
];

for (const m of models) {
  const gltfPath = path.join(process.cwd(), 'public', 'assets', '3d-models', m + '.gltf');
  const json = JSON.parse(fs.readFileSync(gltfPath, 'utf8'));
  console.log('\n=========================================');
  console.log('MODEL:', m);
  console.log('Nodes count:', json.nodes?.length);
  console.log('Meshes count:', json.meshes?.length);
  
  if (json.nodes) {
    json.nodes.forEach((node, idx) => {
      if (node.name || node.translation || node.rotation || node.scale) {
        console.log(`  Node ${idx} [${node.name || 'unnamed'}]:`, 
          node.translation ? 'T:' + JSON.stringify(node.translation) : '',
          node.rotation ? 'R:' + JSON.stringify(node.rotation) : '',
          node.scale ? 'S:' + JSON.stringify(node.scale) : ''
        );
      }
    });
  }

  // Accessors bounds
  let overallMin = [Infinity, Infinity, Infinity];
  let overallMax = [-Infinity, -Infinity, -Infinity];

  if (json.meshes) {
    json.meshes.forEach((mesh, mIdx) => {
      mesh.primitives.forEach((prim) => {
        const posAccIdx = prim.attributes.POSITION;
        if (posAccIdx !== undefined) {
          const acc = json.accessors[posAccIdx];
          if (acc && acc.min && acc.max) {
            for (let i = 0; i < 3; i++) {
              overallMin[i] = Math.min(overallMin[i], acc.min[i]);
              overallMax[i] = Math.max(overallMax[i], acc.max[i]);
            }
          }
        }
      });
    });
  }
  console.log('  Overall Raw Vertex Bounds:');
  console.log('    X:', overallMin[0].toFixed(2), 'to', overallMax[0].toFixed(2), '(size:', (overallMax[0] - overallMin[0]).toFixed(2) + ')');
  console.log('    Y:', overallMin[1].toFixed(2), 'to', overallMax[1].toFixed(2), '(size:', (overallMax[1] - overallMin[1]).toFixed(2) + ')');
  console.log('    Z:', overallMin[2].toFixed(2), 'to', overallMax[2].toFixed(2), '(size:', (overallMax[2] - overallMin[2]).toFixed(2) + ')');
}
