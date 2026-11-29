'use client';

import { useEffect, useState, useMemo, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { loadStudioModel } from '@/lib/model-loader';
import { STUDIO_MODELS } from '@/lib/asset-manifest';

// In-memory cache for loaded GLTF scenes to avoid re-fetching across re-renders
const loadedSceneCache = new Map();

/**
 * High-performance StudioModel component for React Three Fiber.
 * Automatically applies scale normalization, centers local pivots,
 * grounds objects on the floor (Y = 0), and configures shadow casting and reflections.
 */
export default function StudioModel({
  modelKey,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = null,
  castShadow = true,
  receiveShadow = true,
  autoCenter = true,
  onLoaded = null
}) {
  const modelInfo = STUDIO_MODELS[modelKey];
  const { invalidate } = useThree();
  const [gltfScene, setGltfScene] = useState(() => loadedSceneCache.get(modelKey) || null);
  const [error, setError] = useState(null);
  const rootGroupRef = useRef();
  const onLoadedRef = useRef(onLoaded);
  onLoadedRef.current = onLoaded;

  useEffect(() => {
    if (loadedSceneCache.has(modelKey)) {
      setGltfScene(loadedSceneCache.get(modelKey).clone(true));
      invalidate();
      return;
    }

    let isMounted = true;
    loadStudioModel(modelKey)
      .then((loadedGltf) => {
        if (!isMounted) return;

        // Use scene directly on first load to avoid cloning 1.65M-vertex meshes
        const sceneClone = loadedGltf.scene;

        // For Product Packaging: Hide the oversized cyclorama backdrop sweep (Object_4)
        // so the actual cosmetic packaging set (box, jar, tube, dropper) sits cleanly on the pedestal
        if (modelKey === 'productPackaging') {
          sceneClone.traverse((child) => {
            if (child.name === 'Object_4') {
              child.visible = false;
            }
          });
        }

        // Traverse to enable shadows and tune materials for HDR reflection
        sceneClone.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = castShadow;
            child.receiveShadow = receiveShadow;

            // Ensure materials respond richly to the Christmas Studio environment map
            if (child.material) {
              const mats = Array.isArray(child.material) ? child.material : [child.material];
              mats.forEach((mat) => {
                // High reflection for metals and chrome; subtle realistic reflection for fabrics
                if (mat.metalness > 0.35 || modelKey === 'abstractChromeSculpture') {
                  mat.envMapIntensity = 1.35;
                } else {
                  mat.envMapIntensity = 0.45;
                }
                mat.needsUpdate = true;
              });
            }
          }
        });

        // Auto-center and ground model geometry
        if (autoCenter) {
          sceneClone.updateMatrixWorld(true);
          const box = new THREE.Box3().setFromObject(sceneClone);
          const center = new THREE.Vector3();
          box.getCenter(center);

          // Shift internal scene so its horizontal center is at (0, 0) and bottom is at Y = 0
          sceneClone.position.set(-center.x, -box.min.y, -center.z);
        }

        loadedSceneCache.set(modelKey, sceneClone);
        setGltfScene(sceneClone);
        invalidate();
        if (onLoadedRef.current) onLoadedRef.current(sceneClone);
      })
      .catch((err) => {
        console.error(`[StudioModel] Failed to load model "${modelKey}":`, err);
        if (isMounted) setError(err);
      });

    return () => {
      isMounted = false;
    };
  }, [modelKey, castShadow, receiveShadow, autoCenter, invalidate]);

  // Determine effective scale
  const finalScale = useMemo(() => {
    if (scale) return scale;
    if (modelInfo?.recommendedScale) return modelInfo.recommendedScale;
    return [1, 1, 1];
  }, [scale, modelInfo]);

  if (error || !gltfScene) {
    return null;
  }

  return (
    <group
      ref={rootGroupRef}
      position={position}
      rotation={rotation}
      scale={finalScale}
      name={`model-${modelKey}`}
    >
      <primitive object={gltfScene} />
    </group>
  );
}
