import fs from 'fs';
const p = 'D:/10 Pixels/public/assets/3d-models/Product packaging.gltf';
const json = JSON.parse(fs.readFileSync(p, 'utf8'));

console.log('Materials in Product packaging.gltf:');
json.materials.forEach((mat, i) => {
  console.log(`Material ${i}: "${mat.name}", pbr:`, JSON.stringify(mat.pbrMetallicRoughness));
});
