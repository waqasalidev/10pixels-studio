import fs from 'fs';
import path from 'path';
import * as THREE from 'three';
import { EXRLoader } from 'three/examples/jsm/loaders/EXRLoader.js';

const ROOT = 'D:/10 Pixels';
const PUBLIC = path.join(ROOT, 'public');
const MODELS_DIR = path.join(PUBLIC, 'assets/3d-models');
const TEXTURES_DIR = path.join(PUBLIC, 'assets/textures');
const ENVS_DIR = path.join(PUBLIC, 'assets/environments');
const POSTERS_DIR = path.join(PUBLIC, 'assets/posters');
const FRAMES_DIR = path.join(PUBLIC, 'frames');

console.log('====================================================');
console.log('10PIXELS COMPREHENSIVE ASSET AUDIT & TECHNICAL CHECK');
console.log('Three.js Revision:', THREE.REVISION);
console.log('====================================================\n');

// 1. EXR COMPATIBILITY AUDIT
console.log('>>> 1. ENVIRONMENT MAP AUDIT (EXR)');
const exrFiles = ['christmas_photo_studio_06_4k.exr', 'tv_studio_4k.exr'];
const exrLoader = new EXRLoader();
const exrReport = [];

for (const exrName of exrFiles) {
  const exrPath = path.join(ENVS_DIR, exrName);
  const stat = fs.statSync(exrPath);
  const sizeMB = (stat.size / (1024 * 1024)).toFixed(2);
  
  try {
    const buffer = fs.readFileSync(exrPath);
    const arrayBuffer = buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength);
    const parsed = exrLoader.parse(arrayBuffer);
    
    exrReport.push({
      file: exrName,
      status: 'VALID',
      sizeMB: `${sizeMB} MB`,
      resolution: `${parsed.width}x${parsed.height}`,
      type: parsed.type === THREE.FloatType ? 'FloatType' : parsed.type === THREE.HalfFloatType ? 'HalfFloatType' : parsed.type,
      format: parsed.format === THREE.RGBAFormat ? 'RGBAFormat' : parsed.format,
      compression: parsed.header?.compression,
      lineOrder: parsed.header?.lineOrder
    });
    console.log(`[PASS] ${exrName} (${sizeMB} MB) parsed: ${parsed.width}x${parsed.height}, ${parsed.header?.compression} compression`);
  } catch (err) {
    exrReport.push({
      file: exrName,
      status: 'FAILED',
      sizeMB: `${sizeMB} MB`,
      error: err.message
    });
    console.error(`[FAIL] ${exrName}: ${err.message}`);
  }
}

// 2. GLTF & BIN & TEXTURE AUDIT
console.log('\n>>> 2. GLTF MODELS, BIN BUFFERS & TEXTURES AUDIT');
const gltfFiles = fs.readdirSync(MODELS_DIR).filter(f => f.endsWith('.gltf'));
const modelsReport = [];

// Get all files on disk in models dir
const diskModelFiles = fs.readdirSync(MODELS_DIR);
// Get all texture files in subdirs
const textureCategories = fs.readdirSync(TEXTURES_DIR, { withFileTypes: true }).filter(d => d.isDirectory());
const textureIndex = new Map();
for (const cat of textureCategories) {
  const catFiles = fs.readdirSync(path.join(TEXTURES_DIR, cat.name));
  for (const f of catFiles) {
    textureIndex.set(f.toLowerCase(), {
      category: cat.name,
      filename: f,
      relPath: path.posix.join('assets/textures', cat.name, f),
      size: fs.statSync(path.join(TEXTURES_DIR, cat.name, f)).size
    });
  }
}

for (const gltfFile of gltfFiles) {
  const gltfPath = path.join(MODELS_DIR, gltfFile);
  const gltfStat = fs.statSync(gltfPath);
  const content = JSON.parse(fs.readFileSync(gltfPath, 'utf8'));
  
  const modelName = gltfFile.replace('.gltf', '');
  
  // Calculate vertex count and triangle count
  let totalVertices = 0;
  let totalIndices = 0;
  let totalPrimitives = 0;
  const materialsUsed = new Set();
  
  if (content.meshes) {
    for (const mesh of content.meshes) {
      for (const prim of mesh.primitives || []) {
        totalPrimitives++;
        if (prim.attributes && prim.attributes.POSITION !== undefined) {
          const acc = content.accessors[prim.attributes.POSITION];
          if (acc) totalVertices += acc.count;
        }
        if (prim.indices !== undefined) {
          const acc = content.accessors[prim.indices];
          if (acc) totalIndices += acc.count;
        }
        if (prim.material !== undefined && content.materials && content.materials[prim.material]) {
          materialsUsed.add(content.materials[prim.material].name || `mat_${prim.material}`);
        }
      }
    }
  }

  // Dimensions
  let dimensions = null;
  if (content.accessors && content.meshes) {
    let minB = [Infinity, Infinity, Infinity];
    let maxB = [-Infinity, -Infinity, -Infinity];
    let hasPos = false;
    for (const mesh of content.meshes) {
      for (const prim of mesh.primitives || []) {
        if (prim.attributes?.POSITION !== undefined) {
          const acc = content.accessors[prim.attributes.POSITION];
          if (acc?.min && acc?.max) {
            hasPos = true;
            for (let i = 0; i < 3; i++) {
              if (acc.min[i] < minB[i]) minB[i] = acc.min[i];
              if (acc.max[i] > maxB[i]) maxB[i] = acc.max[i];
            }
          }
        }
      }
    }
    if (hasPos) {
      dimensions = {
        min: minB.map(n => Math.round(n * 100) / 100),
        max: maxB.map(n => Math.round(n * 100) / 100),
        size: [
          Math.round((maxB[0] - minB[0]) * 100) / 100,
          Math.round((maxB[1] - minB[1]) * 100) / 100,
          Math.round((maxB[2] - minB[2]) * 100) / 100
        ]
      };
    }
  }

  // Buffer Audit
  const bufferAudit = [];
  for (const b of content.buffers || []) {
    const rawUri = b.uri;
    const directPath = path.join(MODELS_DIR, rawUri || '');
    const directExists = rawUri ? fs.existsSync(directPath) : false;
    
    // Check if there is an associated bin on disk matching model name
    let matchedDiskBin = null;
    let matchedSize = 0;
    // Look for files with .bin
    for (const df of diskModelFiles) {
      if (df.endsWith('.bin') && df.toLowerCase().startsWith(modelName.toLowerCase().replace(/3d model/i, '').trim())) {
        matchedDiskBin = df;
        matchedSize = fs.statSync(path.join(MODELS_DIR, df)).size;
        break;
      }
    }
    // Also exact name checks
    if (!matchedDiskBin) {
      for (const df of diskModelFiles) {
        if (df.endsWith('.bin')) {
          const s = fs.statSync(path.join(MODELS_DIR, df)).size;
          if (s === b.byteLength) {
            matchedDiskBin = df;
            matchedSize = s;
            break;
          }
        }
      }
    }

    bufferAudit.push({
      uriInGltf: rawUri,
      expectedByteLength: b.byteLength,
      directExists,
      matchedDiskBin,
      matchedSize,
      byteLengthMatches: matchedSize === b.byteLength,
      issue: !directExists ? `Buffer URI '${rawUri}' not found directly at ${path.posix.join('assets/3d-models', rawUri)}. Found renamed disk BIN: '${matchedDiskBin}' (${matchedSize} bytes)` : null
    });
  }

  // Texture Audit
  const textureAudit = [];
  for (const img of content.images || []) {
    const rawUri = img.uri;
    const directPath = path.join(MODELS_DIR, rawUri || '');
    const directExists = rawUri ? fs.existsSync(directPath) : false;
    
    // Look up in textureIndex
    const basename = path.basename(rawUri || '').toLowerCase();
    const foundInTextures = textureIndex.get(basename);
    
    textureAudit.push({
      uriInGltf: rawUri,
      directExists,
      foundInTexturesDir: !!foundInTextures,
      actualLocation: foundInTextures ? foundInTextures.relPath : null,
      sizeBytes: foundInTextures ? foundInTextures.size : 0,
      issue: !directExists ? `Texture URI '${rawUri}' not found directly at ${path.posix.join('assets/3d-models', rawUri)}. Located at: '${foundInTextures ? foundInTextures.relPath : 'MISSING'}'` : null
    });
  }

  const modelEntry = {
    modelName,
    gltfFile,
    gltfSize: gltfStat.size,
    meshesCount: content.meshes?.length || 0,
    primitivesCount: totalPrimitives,
    totalVertices,
    trianglesCount: Math.round(totalIndices / 3),
    materialsCount: content.materials?.length || 0,
    materialsList: Array.from(materialsUsed),
    dimensions,
    buffers: bufferAudit,
    textures: textureAudit
  };

  modelsReport.push(modelEntry);
  console.log(`[MODEL] ${modelName}:`);
  console.log(`  Vertices: ${totalVertices.toLocaleString()}, Triangles: ${Math.round(totalIndices / 3).toLocaleString()}, Materials: ${modelEntry.materialsCount}`);
  if (dimensions) {
    console.log(`  Dimensions (W x H x D): ${dimensions.size[0]} x ${dimensions.size[1]} x ${dimensions.size[2]} units`);
  }
  for (const b of bufferAudit) {
    if (b.issue) console.log(`  [BUFFER ISSUE] ${b.issue}`);
    else console.log(`  [BUFFER OK] ${b.uriInGltf}`);
  }
  const brokenTextures = textureAudit.filter(t => !t.directExists);
  if (brokenTextures.length > 0) {
    console.log(`  [TEXTURE ISSUES] ${brokenTextures.length} textures reference relative 'textures/' instead of 'assets/textures/'`);
  } else if (textureAudit.length > 0) {
    console.log(`  [TEXTURES OK] All ${textureAudit.length} textures found directly.`);
  } else {
    console.log(`  [TEXTURES] No external textures (untextured or vertex-colored/procedural).`);
  }
}

// 3. POSTERS AUDIT
console.log('\n>>> 3. POSTERS AUDIT (SVG)');
const posterFiles = fs.readdirSync(POSTERS_DIR);
const postersReport = [];
for (const p of posterFiles) {
  const pPath = path.join(POSTERS_DIR, p);
  const text = fs.readFileSync(pPath, 'utf8');
  const stat = fs.statSync(pPath);
  
  // Extract width/height/viewBox
  const viewBoxMatch = text.match(/viewBox=["']([^"']+)["']/i);
  const widthMatch = text.match(/width=["']([^"']+)["']/i);
  const heightMatch = text.match(/height=["']([^"']+)["']/i);
  
  const posterEntry = {
    file: p,
    sizeBytes: stat.size,
    viewBox: viewBoxMatch ? viewBoxMatch[1] : null,
    width: widthMatch ? widthMatch[1] : null,
    height: heightMatch ? heightMatch[1] : null,
    validXml: text.includes('<svg') && text.includes('</svg>')
  };
  postersReport.push(posterEntry);
  console.log(`[POSTER] ${p} (${stat.size} bytes) - viewBox: ${posterEntry.viewBox || 'none'}, Valid SVG: ${posterEntry.validXml}`);
}

// 4. FRAMES AUDIT
console.log('\n>>> 4. FRAMES AUDIT (JPG)');
const frameFiles = fs.readdirSync(FRAMES_DIR).filter(f => f.endsWith('.jpg')).sort();
console.log(`Total frame count: ${frameFiles.length}`);

// Check sequence 001 to 192
let missingFrames = [];
let totalFramesSize = 0;
for (let i = 1; i <= 192; i++) {
  const expected = `ezgif-frame-${String(i).padStart(3, '0')}.jpg`;
  const fPath = path.join(FRAMES_DIR, expected);
  if (!fs.existsSync(fPath)) {
    missingFrames.push(expected);
  } else {
    totalFramesSize += fs.statSync(fPath).size;
  }
}

console.log(`Frame sequence continuity: ${missingFrames.length === 0 ? 'PERFECT (001 to 192 continuous)' : 'MISSING: ' + missingFrames.join(', ')}`);
console.log(`Total sequence size: ${(totalFramesSize / (1024 * 1024)).toFixed(2)} MB`);

// Write detailed audit JSON to brain scratch
fs.writeFileSync(
  'C:/Users/Sonu Sheikh/.gemini/antigravity/brain/38eaa1b0-21ca-4668-8770-b7edc549ec10/scratch/audit_report.json',
  JSON.stringify({
    exrReport,
    modelsReport,
    postersReport,
    framesReport: {
      totalCount: frameFiles.length,
      isContinuous: missingFrames.length === 0,
      missingFrames,
      totalSizeMB: (totalFramesSize / (1024 * 1024)).toFixed(2)
    }
  }, null, 2)
);

console.log('\nFull audit report saved to scratch/audit_report.json.');
