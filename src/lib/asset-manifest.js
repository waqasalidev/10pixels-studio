/**
 * 10PIXELS — Studio Asset Manifest
 * Complete registry of environment maps, 3D models, textures, posters, and frame sequence.
 */

export const STUDIO_ENVIRONMENTS = {
  // Christmas Studio 06 with the TV-studio camera rig (two pedestal cameras + monitor cart)
  // composited onto the empty floor in front of the curtains. Used by the hero and the 3D studio.
  primary: {
    id: 'studio-merged',
    name: 'Studio (Christmas 06 + TV-studio cameras)',
    filename: 'studio_merged_4k.exr',
    path: '/assets/environments/studio_merged_4k.exr',
    resolution: '4096x2048',
    format: 'EXR (Half-Float HDR, ZIP)',
    compression: 'ZIP',
    fileSizeMB: 16.4,
    role: 'PRIMARY_ENVIRONMENT',
    notes: 'Merged panorama (TV-studio cameras added, wall sign replaced with the 10PIXELS mark). Originals are kept below untouched.'
  },
  christmas: {
    id: 'christmas-studio',
    name: 'Christmas Photo Studio 06',
    filename: 'christmas_photo_studio_06_4k.exr',
    path: '/assets/environments/christmas_photo_studio_06_4k.exr',
    resolution: '4096x2048',
    format: 'EXR (32-bit / Half-Float HDR)',
    compression: 'PIZ',
    fileSizeMB: 17.96,
    role: 'PRIMARY_AND_ONLY_STUDIO_ENVIRONMENT',
    notes: 'Main creative studio environment. Atmosphere, floor, curtains, lighting character preserved.'
  },
  reference: {
    id: 'tv-studio',
    name: 'TV Studio',
    filename: 'tv_studio_4k.exr',
    path: '/assets/environments/tv_studio_4k.exr',
    resolution: '4096x2048',
    format: 'EXR (32-bit / Half-Float HDR)',
    compression: 'PIZ',
    fileSizeMB: 22.65,
    role: 'SECONDARY_REFERENCE_ONLY',
    notes: 'Reference material only. Studio lighting/rigging inspiration for recreating inside Christmas Studio.'
  }
};

export const STUDIO_MODELS = {
  abstractChromeSculpture: {
    id: 'abstract-chrome-sculpture',
    name: 'Abstract Chrome Sculpture',
    gltf: '/assets/3d-models/Abstract chrome sculpture.gltf',
    bin: '/assets/3d-models/Abstract chrome sculpture.bin',
    binFileSize: 5672524,
    binUriInGltf: 'scene.bin',
    textureDir: '/assets/textures/Abstract chrome sculpture',
    textureCount: 46,
    meshCount: 204,
    materialCount: 56,
    vertexCount: 87894,
    triangleCount: 72316,
    rawDimensions: { width: 13.0, height: 2.04, depth: 4.56 },
    recommendedScale: [1, 1, 1],
    notes: 'Complex reflective sculpture with 46 texture maps.'
  },
  cameraLens: {
    id: 'camera-lens-3d',
    name: 'Camera Lens 3D Model',
    gltf: '/assets/3d-models/Camera lens 3D model.gltf',
    bin: '/assets/3d-models/Camera lens 3D model.bin',
    binFileSize: 1240348,
    binUriInGltf: 'scene.bin',
    textureDir: '/assets/textures/Camera lens 3D model',
    textureCount: 10,
    meshCount: 46,
    materialCount: 32,
    vertexCount: 29452,
    triangleCount: 26443,
    rawDimensions: { width: 244.68, height: 120.31, depth: 88.48 },
    recommendedScale: [0.01, 0.01, 0.01],
    notes: 'Modeled in millimeters (~24.5cm). Normalization scale 0.01 brings it to studio meter units (~2.45m or 0.245m).'
  },
  luxurySofa: {
    id: 'luxury-sofa-3d',
    name: 'Luxury Sofa 3D Model',
    gltf: '/assets/3d-models/Luxury sofa 3D model.gltf',
    bin: '/assets/3d-models/Luxury sofa 3D model.bin',
    binFileSize: 775488,
    binUriInGltf: 'scene.bin',
    textureDir: '/assets/textures/Luxury sofa 3D model',
    textureCount: 2,
    meshCount: 7,
    materialCount: 2,
    vertexCount: 9321,
    triangleCount: 13164,
    rawDimensions: { width: 13714.61, height: 3253.9, depth: 7253.9 },
    recommendedScale: [0.0002, 0.0002, 0.0002],
    notes: 'Large units coordinate space. Requires normalization scale factor ~0.0002 to match realistic studio proportions.'
  },
  octaboxSoftbox: {
    id: 'octabox-softbox-3d',
    name: 'Octabox Softbox 3D',
    gltf: '/assets/3d-models/Octabox softbox 3D.gltf',
    bin: '/assets/3d-models/Octabox softbox 3D.bin',
    binFileSize: 710888,
    binUriInGltf: 'scene.bin',
    textureDir: '/assets/textures/Octabox softbox 3D',
    textureCount: 4,
    meshCount: 1,
    materialCount: 1,
    vertexCount: 8648,
    triangleCount: 13118,
    rawDimensions: { width: 6.23, height: 5.42, depth: 13.54 },
    recommendedScale: [0.3, 0.3, 0.3],
    notes: 'Studio lighting equipment model. Clean 1-mesh geometry with PBR metallicRoughness and emissive maps.'
  },
  productPackaging: {
    id: 'product-packaging',
    name: 'Product Packaging',
    gltf: '/assets/3d-models/Product packaging.gltf',
    bin: '/assets/3d-models/Product packaging .bin',
    binFileSize: 66635064,
    binUriInGltf: 'scene.bin',
    textureDir: null,
    textureCount: 0,
    meshCount: 40,
    materialCount: 11,
    vertexCount: 1649544,
    triangleCount: 1154138,
    rawDimensions: { width: 2.0, height: 5.66, depth: 8.79 },
    recommendedScale: [1, 1, 1],
    notes: 'Heavy asset: 66.6MB BIN, 1.15M triangles, 1.65M vertices. Note disk filename contains a space before .bin ("Product packaging .bin").'
  },
  studioTripod: {
    id: 'studio-tripod-3d',
    name: 'Studio Tripod 3D',
    gltf: '/assets/3d-models/Studio tripod 3D.gltf',
    bin: '/assets/3d-models/Studio tripod 3D.bin',
    binFileSize: 1277276,
    binUriInGltf: 'scene.bin',
    textureDir: null,
    textureCount: 0,
    meshCount: 6,
    materialCount: 6,
    vertexCount: 31567,
    triangleCount: 22261,
    rawDimensions: { width: 1.26, height: 2.21, depth: 1.13 },
    recommendedScale: [1, 1, 1],
    notes: 'Studio camera tripod rig. Clean real-world scale (height 2.21m).'
  },
  typographySculpture: {
    id: 'typography-3d-sculpture',
    name: 'Typography 3D Sculpture',
    gltf: '/assets/3d-models/Typography 3D sculpture.gltf',
    bin: '/assets/3d-models/Typography 3D sculpture.bin',
    binFileSize: 1220364,
    binUriInGltf: 'scene.bin',
    textureDir: '/assets/textures/Typography 3D sculpture',
    textureCount: 2,
    meshCount: 6,
    materialCount: 5,
    vertexCount: 22437,
    triangleCount: 12221,
    rawDimensions: { width: 5.02, height: 2.53, depth: 2.0 },
    recommendedScale: [1, 1, 1],
    notes: 'Zenful 3D sculptural typography. Contains 2 texture maps.'
  }
};

export const STUDIO_POSTERS = [
  {
    id: 'poster-cinematic',
    title: 'Cinematic Poster',
    filename: 'poster-cinematic.svg',
    path: '/assets/posters/poster-cinematic.svg',
    viewBox: '0 0 1024 1440',
    aspectRatio: '1:1.406',
    format: 'SVG'
  },
  {
    id: 'poster-editorial',
    title: 'Editorial Poster',
    filename: 'poster-editorial.svg',
    path: '/assets/posters/poster-editorial.svg',
    viewBox: '0 0 1024 1440',
    aspectRatio: '1:1.406',
    format: 'SVG'
  },
  {
    id: 'poster-typography',
    title: 'Typography Poster',
    filename: 'poster-typography.svg',
    path: '/assets/posters/poster-typography.svg',
    viewBox: '0 0 1024 1440',
    aspectRatio: '1:1.406',
    format: 'SVG'
  }
];

export const STUDIO_FRAMES = {
  count: 238,
  basePath: '/frames',
  filePattern: 'ezgif-frame-{index}.jpg',
  padLength: 3,
  firstFrame: 'ezgif-frame-001.jpg',
  lastFrame: 'ezgif-frame-238.jpg',
  resolution: { width: 1280, height: 720 },
  aspectRatio: '16:9',
  format: 'JPEG',
  totalSizeMB: 7.30,
  isContinuous: true
};
