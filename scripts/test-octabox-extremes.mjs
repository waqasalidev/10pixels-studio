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
        
        // Find maximum X vertex (tip of boom arm / front of octabox)
        let maxX = -Infinity, maxX_idx = -1;
        let minX = Infinity, minX_idx = -1;
        let maxZ = -Infinity, maxZ_idx = -1;
        let minZ = Infinity, minZ_idx = -1;
        
        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i);
          const z = pos.getZ(i);
          if (x > maxX) { maxX = x; maxX_idx = i; }
          if (x < minX) { minX = x; minX_idx = i; }
          if (z > maxZ) { maxZ = z; maxZ_idx = i; }
          if (z < minZ) { minZ = z; minZ_idx = i; }
        }
        
        console.log(`Max X vertex (${maxX_idx}): [${pos.getX(maxX_idx).toFixed(2)}, ${pos.getY(maxX_idx).toFixed(2)}, ${pos.getZ(maxX_idx).toFixed(2)}], Normal: [${norm.getX(maxX_idx).toFixed(2)}, ${norm.getY(maxX_idx).toFixed(2)}, ${norm.getZ(maxX_idx).toFixed(2)}]`);
        console.log(`Min X vertex (${minX_idx}): [${pos.getX(minX_idx).toFixed(2)}, ${pos.getY(minX_idx).toFixed(2)}, ${pos.getZ(minX_idx).toFixed(2)}], Normal: [${norm.getX(minX_idx).toFixed(2)}, ${norm.getY(minX_idx).toFixed(2)}, ${norm.getZ(minX_idx).toFixed(2)}]`);
        console.log(`Max Z vertex (${maxZ_idx}): [${pos.getX(maxZ_idx).toFixed(2)}, ${pos.getY(maxZ_idx).toFixed(2)}, ${pos.getZ(maxZ_idx).toFixed(2)}], Normal: [${norm.getX(maxZ_idx).toFixed(2)}, ${norm.getY(maxZ_idx).toFixed(2)}, ${norm.getZ(maxZ_idx).toFixed(2)}]`);
        console.log(`Min Z vertex (${minZ_idx}): [${pos.getX(minZ_idx).toFixed(2)}, ${pos.getY(minZ_idx).toFixed(2)}, ${pos.getZ(minZ_idx).toFixed(2)}], Normal: [${norm.getX(minZ_idx).toFixed(2)}, ${norm.getY(minZ_idx).toFixed(2)}, ${norm.getZ(minZ_idx).toFixed(2)}]`);
      }
    });
  });
});
