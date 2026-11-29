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

  // 1. Define Product Packaging on Pedestal
  // Pedestal position: [0.60, 0.00, -1.60], surface at Y = 0.85m
  const productGltf = await loadModel('Product packaging', 'Product packaging .bin');
  const product = productGltf.scene;
  // Hide Object_4 (cyclorama sweep)
  product.traverse(c => { if (c.name === 'Object_4') c.visible = false; });
  
  // Auto-center product
  product.updateMatrixWorld(true);
  const prodBoxRaw = new THREE.Box3().setFromObject(product);
  const prodCenter = new THREE.Vector3();
  prodBoxRaw.getCenter(prodCenter);
  product.position.set(-prodCenter.x, -prodBoxRaw.min.y, -prodCenter.z);

  const productWrapper = new THREE.Group();
  productWrapper.add(product);
  productWrapper.scale.set(0.26, 0.26, 0.26);
  productWrapper.position.set(0.60, 0.85, -1.60);
  productWrapper.updateMatrixWorld(true);

  const productWorldBox = new THREE.Box3().setFromObject(productWrapper);
  const productTarget = new THREE.Vector3();
  productWorldBox.getCenter(productTarget);

  console.log('PRODUCT PACKAGING ON PEDESTAL:');
  console.log('  World Bounding Box:');
  console.log(`    X: [${productWorldBox.min.x.toFixed(4)}, ${productWorldBox.max.x.toFixed(4)}] (size: ${(productWorldBox.max.x - productWorldBox.min.x).toFixed(4)}m)`);
  console.log(`    Y: [${productWorldBox.min.y.toFixed(4)}, ${productWorldBox.max.y.toFixed(4)}] (size: ${(productWorldBox.max.y - productWorldBox.min.y).toFixed(4)}m)`);
  console.log(`    Z: [${productWorldBox.min.z.toFixed(4)}, ${productWorldBox.max.z.toFixed(4)}] (size: ${(productWorldBox.max.z - productWorldBox.min.z).toFixed(4)}m)`);
  console.log(`  Target Center of Packaging: [${productTarget.x.toFixed(4)}, ${productTarget.y.toFixed(4)}, ${productTarget.z.toFixed(4)}]`);

  // 2. Setup Tripod & Camera Lens Rig
  // Rig Group positioned at [-0.40, 0.00, +0.80]
  const rigPos = new THREE.Vector3(-0.40, 0.00, 0.80);
  const lensMountPos = new THREE.Vector3(-0.40, 2.42, 0.80); // Exact top plate of tripod

  // Calculate direction from lens mount to product center
  const aimVector = new THREE.Vector3().subVectors(productTarget, lensMountPos).normalize();
  console.log('\nAIMING CALCULATIONS:');
  console.log('  From Lens Mount:', lensMountPos.x.toFixed(4), lensMountPos.y.toFixed(4), lensMountPos.z.toFixed(4));
  console.log('  To Product Center:', productTarget.x.toFixed(4), productTarget.y.toFixed(4), productTarget.z.toFixed(4));
  console.log(`  Aim Vector: [${aimVector.x.toFixed(4)}, ${aimVector.y.toFixed(4)}, ${aimVector.z.toFixed(4)}]`);

  // In Three.js, how do we rotate the Lens (native forward = [0, 1, 0]) to point along aimVector?
  // Using Quaternion setFromUnitVectors:
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), aimVector);
  const euler = new THREE.Euler().setFromQuaternion(q, 'YXZ');
  console.log('  Required Euler Rotation (YXZ order):');
  console.log(`    X: ${(euler.x * 180 / Math.PI).toFixed(2)}° (${euler.x.toFixed(4)} rad)`);
  console.log(`    Y: ${(euler.y * 180 / Math.PI).toFixed(2)}° (${euler.y.toFixed(4)} rad)`);
  console.log(`    Z: ${(euler.z * 180 / Math.PI).toFixed(2)}° (${euler.z.toFixed(4)} rad)`);

  const eulerXYZ = new THREE.Euler().setFromQuaternion(q, 'XYZ');
  console.log('  Required Euler Rotation (XYZ order):');
  console.log(`    X: ${(eulerXYZ.x * 180 / Math.PI).toFixed(2)}° (${eulerXYZ.x.toFixed(4)} rad)`);
  console.log(`    Y: ${(eulerXYZ.y * 180 / Math.PI).toFixed(2)}° (${eulerXYZ.y.toFixed(4)} rad)`);
  console.log(`    Z: ${(eulerXYZ.z * 180 / Math.PI).toFixed(2)}° (${eulerXYZ.z.toFixed(4)} rad)`);

  // Verify Raycast Intersection:
  const ray = new THREE.Ray(lensMountPos, aimVector);
  const hitPoint = new THREE.Vector3();
  const intersects = ray.intersectBox(productWorldBox, hitPoint);
  console.log('\nOPTICAL AXIS RAYCAST VERIFICATION:');
  console.log('  Ray Origin (Lens Mount):', ray.origin.toArray().map(v=>v.toFixed(3)));
  console.log('  Ray Direction:', ray.direction.toArray().map(v=>v.toFixed(4)));
  console.log('  Intersects Product Bounding Box?', intersects !== null ? 'YES! DIRECT HIT!' : 'NO');
  if (intersects) {
    console.log(`  Hit Coordinates on Packaging: [${hitPoint.x.toFixed(4)}, ${hitPoint.y.toFixed(4)}, ${hitPoint.z.toFixed(4)}]`);
    console.log(`  Distance to Hit: ${lensMountPos.distanceTo(hitPoint).toFixed(4)} meters`);
  }
});
