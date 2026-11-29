globalThis.self = globalThis;
globalThis.window = globalThis;
globalThis.ProgressEvent = class ProgressEvent { constructor(type, dict) { Object.assign(this, dict); } };

import('three').then(async (THREE) => {
  const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js');
  const fs = await import('fs');
  const path = await import('path');
  
  const models = [
    { name: 'Camera lens 3D model', bin: 'Camera lens 3D model.bin' },
    { name: 'Octabox softbox 3D', bin: 'Octabox softbox 3D.bin' },
    { name: 'Studio tripod 3D', bin: 'Studio tripod 3D.bin' },
    { name: 'Luxury sofa 3D model', bin: 'Luxury sofa 3D model.bin' },
    { name: 'Product packaging', bin: 'Product packaging .bin' }
  ];
  
  for (const m of models) {
    const dir = path.join(process.cwd(), 'public', 'assets', '3d-models');
    const gltfPath = path.join(dir, m.name + '.gltf');
    const binPath = path.join(dir, m.bin);
    
    const manager = new THREE.LoadingManager();
    manager.setURLModifier((url) => {
      if (url.endsWith('scene.bin') || url.includes('.bin')) {
        return 'data:application/octet-stream;base64,' + fs.readFileSync(binPath).toString('base64');
      }
      return 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
    });
    
    const loader = new GLTFLoader(manager);
    const gltfContent = fs.readFileSync(gltfPath, 'utf8');
    
    await new Promise((resolve) => {
      loader.parse(gltfContent, dir + '/', (gltf) => {
        console.log('\n======================================================');
        console.log('ANATOMICAL AUDIT:', m.name);
        const scene = gltf.scene;
        scene.updateMatrixWorld(true);
        
        const overallBox = new THREE.Box3().setFromObject(scene);
        const overallSize = new THREE.Vector3();
        overallBox.getSize(overallSize);
        console.log('  Total Scene Bounding Box:');
        console.log(`    X: [${overallBox.min.x.toFixed(2)}, ${overallBox.max.x.toFixed(2)}] (size: ${overallSize.x.toFixed(2)})`);
        console.log(`    Y: [${overallBox.min.y.toFixed(2)}, ${overallBox.max.y.toFixed(2)}] (size: ${overallSize.y.toFixed(2)})`);
        console.log(`    Z: [${overallBox.min.z.toFixed(2)}, ${overallBox.max.z.toFixed(2)}] (size: ${overallSize.z.toFixed(2)})`);
        
        // Audit vertices for specific parts
        if (m.name === 'Camera lens 3D model') {
          // Find the front glass element vs rear mount
          let glassMin = new THREE.Vector3(Infinity, Infinity, Infinity);
          let glassMax = new THREE.Vector3(-Infinity, -Infinity, -Infinity);
          let mountMin = new THREE.Vector3(Infinity, Infinity, Infinity);
          let mountMax = new THREE.Vector3(-Infinity, -Infinity, -Infinity);
          
          scene.traverse(c => {
            if (c.isMesh) {
              const b = new THREE.Box3().setFromObject(c);
              if (c.name.includes('Sphere') || c.name.includes('glass')) {
                glassMin.min(b.min);
                glassMax.max(b.max);
              }
              if (c.name.includes('end cap') || c.name.includes('bottom ring') || c.name.includes('Object_82')) {
                mountMin.min(b.min);
                mountMax.max(b.max);
              }
            }
          });
          console.log('  Lens Front Glass Box Y:', glassMin.y.toFixed(2), 'to', glassMax.y.toFixed(2));
          console.log('  Lens Rear Mount Box Y:', mountMin.y.toFixed(2), 'to', mountMax.y.toFixed(2));
          console.log('  -> Optical Axis of Camera Lens is along LOCAL Y AXIS!');
          console.log('  -> Glass front element points in +Y direction; Mount is at -Y.');
        }

        if (m.name === 'Octabox softbox 3D') {
          // Inspect the Octabox meshes and vertices
          scene.traverse(c => {
            if (c.isMesh) {
              const geo = c.geometry;
              const pos = geo.attributes.position;
              const norm = geo.attributes.normal;
              console.log('  Octabox Mesh:', c.name, 'Vertex count:', pos.count);
              
              // Find the vertices at the extreme Z coordinates
              let minZVerts = [];
              let maxZVerts = [];
              let minZNorm = new THREE.Vector3();
              let maxZNorm = new THREE.Vector3();
              
              for (let i = 0; i < pos.count; i++) {
                const z = pos.getZ(i);
                if (z < 1.0) { // Near Z min (~0.01)
                  minZNorm.add(new THREE.Vector3(norm.getX(i), norm.getY(i), norm.getZ(i)));
                }
                if (z > 12.0) { // Near Z max (~13.5)
                  maxZNorm.add(new THREE.Vector3(norm.getX(i), norm.getY(i), norm.getZ(i)));
                }
              }
              minZNorm.normalize();
              maxZNorm.normalize();
              console.log('  Normals near Z min (Z ~ 0):', minZNorm.x.toFixed(3), minZNorm.y.toFixed(3), minZNorm.z.toFixed(3));
              console.log('  Normals near Z max (Z ~ 13.5):', maxZNorm.x.toFixed(3), maxZNorm.y.toFixed(3), maxZNorm.z.toFixed(3));
              
              // Check height bounds at Z min vs Z max to identify stand vs softbox head!
              let minZ_Ymin = Infinity, minZ_Ymax = -Infinity;
              let maxZ_Ymin = Infinity, maxZ_Ymax = -Infinity;
              for (let i = 0; i < pos.count; i++) {
                const z = pos.getZ(i);
                const y = pos.getY(i);
                if (z < 2.0) {
                  minZ_Ymin = Math.min(minZ_Ymin, y);
                  minZ_Ymax = Math.max(minZ_Ymax, y);
                }
                if (z > 10.0) {
                  maxZ_Ymin = Math.min(maxZ_Ymin, y);
                  maxZ_Ymax = Math.max(maxZ_Ymax, y);
                }
              }
              console.log(`  Z < 2.0 height span (Y): [${minZ_Ymin.toFixed(2)}, ${minZ_Ymax.toFixed(2)}] (span: ${(minZ_Ymax - minZ_Ymin).toFixed(2)})`);
              console.log(`  Z > 10.0 height span (Y): [${maxZ_Ymin.toFixed(2)}, ${maxZ_Ymax.toFixed(2)}] (span: ${(maxZ_Ymax - maxZ_Ymin).toFixed(2)})`);
            }
          });
        }

        if (m.name === 'Luxury sofa 3D model') {
          // Check Main Sofa (Node 10) vs backrest and seat
          scene.traverse(c => {
            if (c.name.includes('Sofa_Fabric_0')) {
              const b = new THREE.Box3().setFromObject(c);
              console.log(`  Main Sofa Fabric Box: X:[${b.min.x.toFixed(0)}, ${b.max.x.toFixed(0)}], Y:[${b.min.y.toFixed(0)}, ${b.max.y.toFixed(0)}], Z:[${b.min.z.toFixed(0)}, ${b.max.z.toFixed(0)}]`);
              
              // Let's sample positions to find where the backrest is (high Y) vs seating cushions (low Y)
              const geo = c.geometry;
              const pos = geo.attributes.position;
              let backrestZ = 0, backrestCount = 0;
              let seatZ = 0, seatCount = 0;
              for (let i = 0; i < pos.count; i++) {
                const y = pos.getY(i);
                const z = pos.getZ(i);
                if (y > 800) { // high Y = backrest
                  backrestZ += z;
                  backrestCount++;
                }
                if (y > -200 && y < 300) { // seat cushion level
                  seatZ += z;
                  seatCount++;
                }
              }
              console.log('  Backrest average Z:', (backrestZ / backrestCount).toFixed(1));
              console.log('  Seat cushion average Z:', (seatZ / seatCount).toFixed(1));
            }
          });
        }

        if (m.name === 'Studio tripod 3D') {
          scene.traverse(c => {
            if (c.isMesh) {
              const b = new THREE.Box3().setFromObject(c);
              console.log(`  Tripod Mesh ${c.name}: Y span [${b.min.y.toFixed(2)}, ${b.max.y.toFixed(2)}], Z span [${b.min.z.toFixed(2)}, ${b.max.z.toFixed(2)}]`);
            }
          });
        }

        resolve();
      }, err => {
        console.error(err);
        resolve();
      });
    });
  }
});
