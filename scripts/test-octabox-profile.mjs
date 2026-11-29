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
        // Let's check radius (distance from center line in XY) as function of Z!
        console.log('Octabox Z profile (Z -> radius in XY):');
        for (let zTarget = 0.5; zTarget <= 13.5; zTarget += 1.5) {
          let rMax = 0, count = 0;
          for (let i = 0; i < pos.count; i++) {
            const z = pos.getZ(i);
            if (Math.abs(z - zTarget) < 0.75) {
              const x = pos.getX(i);
              const y = pos.getY(i);
              const r = Math.hypot(x - 0.35, y);
              rMax = Math.max(rMax, r);
              count++;
            }
          }
          console.log(`  Z ≈ ${zTarget.toFixed(1)}: radius = ${rMax.toFixed(2)} (points: ${count})`);
        }
      }
    });
  });
});
