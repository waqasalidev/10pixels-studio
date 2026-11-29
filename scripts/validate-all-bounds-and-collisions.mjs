globalThis.self = globalThis;
globalThis.window = globalThis;
globalThis.ProgressEvent = class ProgressEvent { constructor(type, dict) { Object.assign(this, dict); } };

import('three').then(async (THREE) => {
  console.log('================================================================');
  console.log('2. BOUNDING BOX & SPATIAL CLEARANCE VALIDATION');
  console.log('================================================================');

  // Proposed coordinates:
  const assets = {
    luxurySofa: { pos: [-3.10, 0.00, -1.80], size: [2.47, 0.85, 1.10], name: 'Luxury Sofa Suite' },
    sideTable:  { pos: [-1.50, 0.00, -2.40], size: [0.44, 0.44, 0.44], name: 'Lounge Side Table' },
    octabox:    { pos: [-1.65, 0.00, -0.30], size: [1.10, 2.30, 1.10], name: 'Octabox Key Rig' },
    tripodRig:  { pos: [-0.40, 0.00, +0.80], size: [1.20, 2.47, 1.10], name: 'Studio Tripod & Camera' },
    pedestal:   { pos: [+0.60, 0.00, -1.60], size: [0.65, 0.85, 0.65], name: 'Product Pedestal' },
    packaging:  { pos: [+0.60, 0.85, -1.60], size: [0.55, 0.55, 0.55], name: 'Cosmetic Packaging' },
    galleryWall:{ pos: [+2.60, 0.00, -3.80], size: [3.60, 2.35, 0.10], name: 'Exhibition Flat' },
    chromeSculp:{ pos: [+1.80, 0.00, -2.50], size: [0.55, 1.40, 0.55], name: 'Chrome Sculpture Plinth' },
    typography: { pos: [+3.30, 0.00, -2.20], size: [1.50, 0.95, 1.00], name: 'Typography 3D Sculpture' }
  };

  // Build AABBs (Axis-Aligned Bounding Boxes)
  const aabbs = {};
  for (const [key, item] of Object.entries(assets)) {
    const halfX = item.size[0] / 2;
    const halfY = item.size[1];
    const halfZ = item.size[2] / 2;
    const min = new THREE.Vector3(item.pos[0] - halfX, item.pos[1], item.pos[2] - halfZ);
    const max = new THREE.Vector3(item.pos[0] + halfX, item.pos[1] + halfY, item.pos[2] + halfZ);
    aabbs[key] = new THREE.Box3(min, max);
  }

  // Pairwise distance and collision test
  const keys = Object.keys(assets);
  let collisionsFound = 0;
  console.log('\nPairwise Object Clearances:');
  for (let i = 0; i < keys.length; i++) {
    for (let j = i + 1; j < keys.length; j++) {
      const k1 = keys[i], k2 = keys[j];
      const box1 = aabbs[k1], box2 = aabbs[k2];
      const p1 = new THREE.Vector3(...assets[k1].pos);
      const p2 = new THREE.Vector3(...assets[k2].pos);
      const centerDist = p1.distanceTo(p2);
      
      const intersects = box1.intersectsBox(box2);
      // Skip intentional child-parent stacking (pedestal + packaging, plinth + sculpture)
      if (k1 === 'pedestal' && k2 === 'packaging') continue;

      if (intersects) {
        console.log(`  [COLLISION WARNING] ${assets[k1].name} intersects ${assets[k2].name}!`);
        collisionsFound++;
      } else {
        // Calculate edge-to-edge clearance distance
        const dx = Math.max(0, Math.max(box1.min.x - box2.max.x, box2.min.x - box1.max.x));
        const dz = Math.max(0, Math.max(box1.min.z - box2.max.z, box2.min.z - box1.max.z));
        const edgeClearance = Math.hypot(dx, dz);
        console.log(`  ✓ ${assets[k1].name.padEnd(25)} <-> ${assets[k2].name.padEnd(25)}: Center: ${centerDist.toFixed(2)}m | Edge Clearance: ${edgeClearance.toFixed(2)}m`);
      }
    }
  }

  console.log(`\nCollision Test Result: ${collisionsFound === 0 ? 'ZERO COLLISIONS DETECTED! ALL ASSETS HAVE DEDICATED PHYSICAL VOLUMES.' : collisionsFound + ' collisions found!'}`);
});
