globalThis.self = globalThis;
globalThis.window = globalThis;
globalThis.ProgressEvent = class ProgressEvent { constructor(type, dict) { Object.assign(this, dict); } };

import('three').then(async (THREE) => {
  const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js');
  const fs = await import('fs');
  const path = await import('path');
  
  const dir = path.join(process.cwd(), 'public', 'assets', '3d-models');
  
  function loadModel(name, binName) {
    const gltfPath = path.join(dir, name + '.gltf');
    const binPath = path.join(dir, binName);
    const manager = new THREE.LoadingManager();
    manager.setURLModifier((url) => {
      if (url.includes('.bin')) return 'data:application/octet-stream;base64,' + fs.readFileSync(binPath).toString('base64');
      return 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
    });
    const loader = new GLTFLoader(manager);
    const gltfContent = fs.readFileSync(gltfPath, 'utf8');
    return new Promise((resolve, reject) => {
      loader.parse(gltfContent, dir + '/', (gltf) => resolve(gltf), reject);
    });
  }

  console.log('================================================================');
  console.log('1. PHOTOGRAPHY RIG MATHEMATICAL VALIDATION');
  console.log('================================================================');

  const tripodGltf = await loadModel('Studio tripod 3D', 'Studio tripod 3D.bin');
  const lensGltf = await loadModel('Camera lens 3D model', 'Camera lens 3D model.bin');
  const productGltf = await loadModel('Product packaging', 'Product packaging .bin');

  const tripod = tripodGltf.scene;
  const lens = lensGltf.scene;
  const product = productGltf.scene;

  // Auto-center helper (same logic as StudioModel.js)
  function autoCenter(root) {
    root.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(root);
    const center = new THREE.Vector3();
    box.getCenter(center);
    root.position.set(-center.x, -box.min.y, -center.z);
    const wrapper = new THREE.Group();
    wrapper.add(root);
    wrapper.updateMatrixWorld(true);
    return { wrapper, originalBox: box, finalBox: new THREE.Box3().setFromObject(wrapper) };
  }

  const tripodCentered = autoCenter(tripod);
  console.log('Tripod Bounds after Grounding (Y=0):');
  console.log('  Y min:', tripodCentered.finalBox.min.y.toFixed(4), 'Y max:', tripodCentered.finalBox.max.y.toFixed(4));
  console.log('  Total Tripod Height:', (tripodCentered.finalBox.max.y - tripodCentered.finalBox.min.y).toFixed(4), 'meters');

  // Let us inspect the tripod head plate vertices (the top surface where the camera mounts)
  let headTopY = -Infinity;
  let headCenter = new THREE.Vector3();
  let headVertices = 0;
  tripod.traverse(c => {
    if (c.isMesh) {
      const b = new THREE.Box3().setFromObject(c);
      // Meshes near top
      if (b.max.y > tripodCentered.finalBox.max.y - 0.08) {
        console.log('  Tripod Head Top Mesh:', c.name, 'Bounds Y: [', b.min.y.toFixed(4), ',', b.max.y.toFixed(4), ']');
        headTopY = Math.max(headTopY, b.max.y);
      }
    }
  });
  console.log('  -> Exact Mounting Plate Top Surface Y =', headTopY.toFixed(4), 'meters');

  // Inspect Lens Dimensions at scale 0.001 (real-world mm to m) vs 0.0035
  const lensBoxRaw = new THREE.Box3().setFromObject(lens);
  const lensRawSize = new THREE.Vector3();
  lensBoxRaw.getSize(lensRawSize);
  console.log('\nCamera Lens Raw Dimensions (in mm):');
  console.log('  X (length):', lensRawSize.x.toFixed(2), 'mm');
  console.log('  Y (collar height):', lensRawSize.y.toFixed(2), 'mm');
  console.log('  Z (barrel diameter):', lensRawSize.z.toFixed(2), 'mm');
  console.log('At scale 0.001 (1mm = 0.001m): Length =', (lensRawSize.x * 0.001).toFixed(3), 'm (24.5cm), Height =', (lensRawSize.y * 0.001).toFixed(3), 'm (12.0cm)');
  console.log('At scale 0.0035: Length =', (lensRawSize.x * 0.0035).toFixed(3), 'm (85.6cm)');

  // Determine correct lens orientation in the lens model
  // In our previous audit, the optical axis was along local X or local Y?
  // Let us check which axis has the 244.68mm length!
  console.log('  Axis with longest dimension (barrel length):');
  if (lensRawSize.x > lensRawSize.y && lensRawSize.x > lensRawSize.z) {
    console.log('  -> BARREL LENGTH IS ALONG LOCAL X AXIS! (length = ' + lensRawSize.x.toFixed(2) + 'mm)');
  } else if (lensRawSize.y > lensRawSize.x && lensRawSize.y > lensRawSize.z) {
    console.log('  -> BARREL LENGTH IS ALONG LOCAL Y AXIS! (length = ' + lensRawSize.y.toFixed(2) + 'mm)');
  } else {
    console.log('  -> BARREL LENGTH IS ALONG LOCAL Z AXIS! (length = ' + lensRawSize.z.toFixed(2) + 'mm)');
  }

  // Find front glass element X coordinate vs rear mount X coordinate
  let glassCenter = new THREE.Vector3();
  let mountCenter = new THREE.Vector3();
  lens.traverse(c => {
    if (c.name && c.name.includes('Sphere002')) {
      new THREE.Box3().setFromObject(c).getCenter(glassCenter);
    }
    if (c.name && (c.name.includes('Object_82') || c.name.includes('end cap'))) {
      new THREE.Box3().setFromObject(c).getCenter(mountCenter);
    }
  });
  console.log('  Front Glass Element Center:', glassCenter.x.toFixed(2), glassCenter.y.toFixed(2), glassCenter.z.toFixed(2));
  console.log('  Rear Bayonet Mount Center:', mountCenter.x.toFixed(2), mountCenter.y.toFixed(2), mountCenter.z.toFixed(2));
  const barrelVector = new THREE.Vector3().subVectors(glassCenter, mountCenter).normalize();
  console.log('  -> Native Optical Direction Vector (Mount -> Glass):', 
    barrelVector.x.toFixed(4), barrelVector.y.toFixed(4), barrelVector.z.toFixed(4));
});
