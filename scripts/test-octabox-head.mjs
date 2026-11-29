globalThis.self = globalThis;
globalThis.window = globalThis;
globalThis.ProgressEvent = class ProgressEvent { constructor(type, dict) { Object.assign(this, dict); } };

import('three').then(async (THREE) => {
  const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js');
  const fs = await import('fs');
  const path = await import('path');
  
  const dir = path.join(process.cwd(), 'public', 'assets', '3d-models');
  const gltfPath = path.join(dir, 'Octabox softbox 3D.gltf');
  const binPath = path.join(dir, 'Octabox softbox 3D.bin');
  
  const manager = new THREE.LoadingManager();
  manager.setURLModifier((url) => {
    if (url.includes('.bin')) return 'data:application/octet-stream;base64,' + fs.readFileSync(binPath).toString('base64');
    return 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
  });
  
  const loader = new GLTFLoader(manager);
  const gltfContent = fs.readFileSync(gltfPath, 'utf8');
  loader.parse(gltfContent, dir + '/', (gltf) => {
    gltf.scene.traverse(c => {
      if (c.isMesh) {
        const geo = c.geometry;
        const pos = geo.attributes.position;
        const norm = geo.attributes.normal;
        
        // Vertices in the head (Z > 8.0)
        let minX = Infinity, maxX = -Infinity;
        let minY = Infinity, maxY = -Infinity;
        let avgHeadNormal = new THREE.Vector3();
        let headVertCount = 0;
        
        for (let i = 0; i < pos.count; i++) {
          const z = pos.getZ(i);
          if (z > 8.0) {
            minX = Math.min(minX, pos.getX(i));
            maxX = Math.max(maxX, pos.getX(i));
            minY = Math.min(minY, pos.getY(i));
            maxY = Math.max(maxY, pos.getY(i));
            avgHeadNormal.x += norm.getX(i);
            avgHeadNormal.y += norm.getY(i);
            avgHeadNormal.z += norm.getZ(i);
            headVertCount++;
          }
        }
        avgHeadNormal.divideScalar(headVertCount);
        console.log(`Octabox Head (Z > 8.0):`);
        console.log(`  X bounds: [${minX.toFixed(2)}, ${maxX.toFixed(2)}]`);
        console.log(`  Y bounds: [${minY.toFixed(2)}, ${maxY.toFixed(2)}]`);
        console.log(`  Avg Normal: [${avgHeadNormal.x.toFixed(3)}, ${avgHeadNormal.y.toFixed(3)}, ${avgHeadNormal.z.toFixed(3)}]`);
        
        // Let's find the diffuser front plane: a set of coplanar vertices with nearly identical normal
        for (let i = 0; i < pos.count; i++) {
          if (pos.getZ(i) > 8.0 && Math.abs(norm.getX(i)) > 0.8) {
            console.log(`  Found face pointing along X: X=${pos.getX(i).toFixed(2)}, normX=${norm.getX(i).toFixed(3)}`);
            break;
          }
          if (pos.getZ(i) > 8.0 && Math.abs(norm.getY(i)) > 0.8) {
            console.log(`  Found face pointing along Y: Y=${pos.getY(i).toFixed(2)}, normY=${norm.getY(i).toFixed(3)}`);
            break;
          }
        }
      }
    });
  });
});
