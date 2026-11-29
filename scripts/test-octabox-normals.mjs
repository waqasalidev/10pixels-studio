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
        
        let negZ_center = new THREE.Vector3(), negZ_count = 0;
        let posZ_center = new THREE.Vector3(), posZ_count = 0;
        for (let i = 0; i < pos.count; i++) {
          if (norm.getZ(i) < -0.8) {
            negZ_center.add(new THREE.Vector3(pos.getX(i), pos.getY(i), pos.getZ(i)));
            negZ_count++;
          }
          if (norm.getZ(i) > 0.8) {
            posZ_center.add(new THREE.Vector3(pos.getX(i), pos.getY(i), pos.getZ(i)));
            posZ_count++;
          }
        }
        if (negZ_count > 0) negZ_center.divideScalar(negZ_count);
        if (posZ_count > 0) posZ_center.divideScalar(posZ_count);
        console.log('Vertices facing -Z (count ' + negZ_count + ') center: [x:' + negZ_center.x.toFixed(2) + ', y:' + negZ_center.y.toFixed(2) + ', z:' + negZ_center.z.toFixed(2) + ']');
        console.log('Vertices facing +Z (count ' + posZ_count + ') center: [x:' + posZ_center.x.toFixed(2) + ', y:' + posZ_center.y.toFixed(2) + ', z:' + posZ_center.z.toFixed(2) + ']');
      }
    });
  });
});
