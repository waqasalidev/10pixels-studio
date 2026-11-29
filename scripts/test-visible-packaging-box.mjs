globalThis.self = globalThis;
globalThis.window = globalThis;
globalThis.ProgressEvent = class ProgressEvent { constructor(type, dict) { Object.assign(this, dict); } };

import('three').then(async (THREE) => {
  const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js');
  const fs = await import('fs');
  const path = await import('path');
  const dir = path.join(process.cwd(), 'public', 'assets', '3d-models');
  
  const gltfPath = path.join(dir, 'Product packaging.gltf');
  const binPath = path.join(dir, 'Product packaging .bin');
  const manager = new THREE.LoadingManager();
  manager.setURLModifier((url) => {
    if (url.includes('.bin')) return 'data:application/octet-stream;base64,' + fs.readFileSync(binPath).toString('base64');
    return 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
  });
  const loader = new GLTFLoader(manager);
  const gltf = await new Promise(r => loader.parse(fs.readFileSync(gltfPath, 'utf8'), dir + '/', r));
  
  const box = new THREE.Box3();
  gltf.scene.traverse(c => {
    if (c.isMesh && c.name !== 'Object_4') {
      const b = new THREE.Box3().setFromObject(c);
      box.union(b);
      console.log('Visible packaging mesh:', c.name, 'Size Y:', (b.max.y - b.min.y).toFixed(3), 'Size Z:', (b.max.z - b.min.z).toFixed(3));
    }
  });
  console.log('\nACTUAL VISIBLE COSMETIC ITEMS BOX (Excluding Object_4):');
  console.log('  X:', box.min.x.toFixed(3), 'to', box.max.x.toFixed(3), 'size:', (box.max.x - box.min.x).toFixed(3));
  console.log('  Y:', box.min.y.toFixed(3), 'to', box.max.y.toFixed(3), 'size:', (box.max.y - box.min.y).toFixed(3));
  console.log('  Z:', box.min.z.toFixed(3), 'to', box.max.z.toFixed(3), 'size:', (box.max.z - box.min.z).toFixed(3));
});
