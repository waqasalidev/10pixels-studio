const fs = require('fs');
const path = require('path');

// Helper to inspect binary accessor data
function getAccessorData(json, binBuffer, accIdx) {
  const acc = json.accessors[accIdx];
  const bv = json.bufferViews[acc.bufferView];
  const offset = (bv.byteOffset || 0) + (acc.byteOffset || 0);
  const count = acc.count;
  
  if (acc.type === 'VEC3' && acc.componentType === 5126) { // FLOAT
    const floatArr = new Float32Array(binBuffer.buffer, binBuffer.byteOffset + offset, count * 3);
    return floatArr;
  }
  return null;
}

// 1. Inspect Camera Lens: Find glass vs end cap
{
  const gltfPath = path.join(process.cwd(), 'public', 'assets', '3d-models', 'Camera lens 3D model.gltf');
  const binPath = path.join(process.cwd(), 'public', 'assets', '3d-models', 'Camera lens 3D model.bin');
  const json = JSON.parse(fs.readFileSync(gltfPath, 'utf8'));
  const bin = fs.readFileSync(binPath);

  console.log('=== CAMERA LENS PARTS ===');
  // Check nodes: glass (node 38), end cap (node 81)
  // Let's find their mesh accessors
  json.nodes.forEach((node, idx) => {
    if (node.name && (node.name.includes('glass') || node.name.includes('cap') || node.name.includes('top') || node.name.includes('bottom') || node.name.includes('Line002'))) {
      console.log(`Node ${idx} [${node.name}]: mesh=${node.mesh}, children=${JSON.stringify(node.children)}`);
    }
  });

  // Let's find the mesh for glass and end cap
  // Node 38 [glass] has children [39 (Sphere002)] -> mesh
  const glassNode = json.nodes[39];
  console.log('Glass child node 39:', glassNode);
  if (glassNode && glassNode.mesh !== undefined) {
    const mesh = json.meshes[glassNode.mesh];
    const acc = json.accessors[mesh.primitives[0].attributes.POSITION];
    console.log('Glass Position bounds:', acc.min, 'to', acc.max);
  }

  // Node 81 [end cap001] -> children [82 (Object_82)]
  const capNode = json.nodes[82];
  console.log('End cap child node 82:', capNode);
  if (capNode && capNode.mesh !== undefined) {
    const mesh = json.meshes[capNode.mesh];
    const acc = json.accessors[mesh.primitives[0].attributes.POSITION];
    console.log('End Cap Position bounds:', acc.min, 'to', acc.max);
  }
}

// 2. Inspect Octabox: Find where the front diffuser faces vs the stand
{
  const gltfPath = path.join(process.cwd(), 'public', 'assets', '3d-models', 'Octabox softbox 3D.gltf');
  const binPath = path.join(process.cwd(), 'public', 'assets', '3d-models', 'Octabox softbox 3D.bin');
  const json = JSON.parse(fs.readFileSync(gltfPath, 'utf8'));
  const bin = fs.readFileSync(binPath);

  console.log('\n=== OCTABOX PARTS ===');
  console.log('Materials:', json.materials.map(m => m.name));
  
  // Primitives in mesh 0
  const mesh0 = json.meshes[0];
  mesh0.primitives.forEach((prim, idx) => {
    const acc = json.accessors[prim.attributes.POSITION];
    const normAcc = json.accessors[prim.attributes.NORMAL];
    const mat = json.materials[prim.material]?.name;
    console.log(`Primitive ${idx}: mat=${mat}, count=${acc.count}`);
    console.log(`  Bounds X: [${acc.min[0].toFixed(2)}, ${acc.max[0].toFixed(2)}]`);
    console.log(`  Bounds Y: [${acc.min[1].toFixed(2)}, ${acc.max[1].toFixed(2)}]`);
    console.log(`  Bounds Z: [${acc.min[2].toFixed(2)}, ${acc.max[2].toFixed(2)}]`);

    // Check normals to see direction of face
    const positions = getAccessorData(json, bin, prim.attributes.POSITION);
    const normals = getAccessorData(json, bin, prim.attributes.NORMAL);
    if (normals && positions) {
      let avgN = [0, 0, 0];
      for (let i = 0; i < normals.length; i += 3) {
        avgN[0] += normals[i];
        avgN[1] += normals[i+1];
        avgN[2] += normals[i+2];
      }
      const count = normals.length / 3;
      avgN = avgN.map(v => (v / count).toFixed(3));
      console.log(`  Average Normal: [${avgN.join(', ')}]`);
    }
  });
}

// 3. Inspect Luxury Sofa: Where is front of seating vs backrest?
{
  const gltfPath = path.join(process.cwd(), 'public', 'assets', '3d-models', 'Luxury sofa 3D model.gltf');
  const json = JSON.parse(fs.readFileSync(gltfPath, 'utf8'));

  console.log('\n=== LUXURY SOFA PARTS ===');
  // Check Node 10 [Sofa] vs Node 7 [SingleSofa] vs Node 5 [Table]
  json.nodes.forEach((n, idx) => {
    if (n.name && (n.name.includes('Sofa') || n.name.includes('Table'))) {
      console.log(`Node ${idx} [${n.name}]: translation=${JSON.stringify(n.translation)}, rotation=${JSON.stringify(n.rotation)}`);
      if (n.children) {
        n.children.forEach(cIdx => {
          const c = json.nodes[cIdx];
          if (c.mesh !== undefined) {
            const m = json.meshes[c.mesh];
            const acc = json.accessors[m.primitives[0].attributes.POSITION];
            console.log(`   Mesh child ${c.name}: X=[${acc.min[0].toFixed(1)}, ${acc.max[0].toFixed(1)}], Y=[${acc.min[1].toFixed(1)}, ${acc.max[1].toFixed(1)}], Z=[${acc.min[2].toFixed(1)}, ${acc.max[2].toFixed(1)}]`);
          }
        });
      }
    }
  });
}
