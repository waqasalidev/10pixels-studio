'use client';

import { useEffect, useState } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { STUDIO_POSTERS } from '@/lib/asset-manifest';

/**
 * Individual Framed Studio Poster
 * Respects aspect ratio (1024:1440), matte black aluminum frame, and museum glass reflections.
 */
function FramedPoster({ poster, position, rotation = [0, 0, 0], scale = 1.0 }) {
  const [texture, setTexture] = useState(null);
  const { invalidate } = useThree();

  useEffect(() => {
    const loader = new THREE.TextureLoader();
    loader.load(poster.path, (loadedTex) => {
      loadedTex.colorSpace = THREE.SRGBColorSpace;
      loadedTex.minFilter = THREE.LinearFilter;
      loadedTex.magFilter = THREE.LinearFilter;
      loadedTex.generateMipmaps = false;
      loadedTex.needsUpdate = true;
      setTexture(loadedTex);
      invalidate();
    });
  }, [poster.path, invalidate]);

  // Poster dimensions based on 1024x1440 (aspect ratio: 0.711)
  const height = 1.18 * scale;
  const width = height * (1024 / 1440);
  const frameBorder = 0.025;
  const frameDepth = 0.025;

  return (
    <group position={position} rotation={rotation}>
      {/* Outer Sleek Aluminum Studio Frame */}
      <mesh position={[0, 0, -frameDepth / 2]} castShadow receiveShadow>
        <boxGeometry args={[width + frameBorder * 2, height + frameBorder * 2, frameDepth]} />
        <meshStandardMaterial
          color="#161514"
          roughness={0.4}
          metalness={0.7}
        />
      </mesh>

      {/* Frame Passepartout / White Matting Margin */}
      <mesh position={[0, 0, 0.001]} receiveShadow>
        <planeGeometry args={[width + frameBorder * 0.7, height + frameBorder * 0.7]} />
        <meshStandardMaterial color="#f7f5f2" roughness={0.92} />
      </mesh>

      {/* Poster Print Surface */}
      {texture && (
        <mesh position={[0, 0, 0.003]} receiveShadow>
          <planeGeometry args={[width, height]} />
          <meshStandardMaterial
            map={texture}
            roughness={0.65}
            metalness={0.05}
          />
        </mesh>
      )}

      {/* Museum Glass Reflection Cover (lightweight glossy coat without extra transmission render pass) */}
      <mesh position={[0, 0, 0.006]}>
        <planeGeometry args={[width + frameBorder * 0.7, height + frameBorder * 0.7]} />
        <meshStandardMaterial
          color="#ffffff"
          roughness={0.05}
          metalness={0.9}
          transparent
          opacity={0.12}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

/**
 * Creative Gallery Exhibition Wall Display
 * Elegant architectural studio flat mounting the 3 supplied SVG posters (*ANAMORPHIC*, *CHROMATIC*, *MONOLITH*)
 * at gallery eye level, integrated into Zone D of the Christmas Studio.
 */
export default function StudioPosters({
  position = [2.4, 0, -3.2],
  rotation = [0, -Math.PI * 0.083, 0]
}) {
  const [p1, p2, p3] = STUDIO_POSTERS;

  return (
    <group position={position} rotation={rotation} name="studio-posters-gallery">
      {/* Architectural Studio Exhibition Flat (Width: 4.2m, Height: 2.8m) */}
      <mesh position={[0, 1.4, -0.05]} receiveShadow castShadow>
        <boxGeometry args={[4.2, 2.8, 0.10]} />
        <meshStandardMaterial
          color="#e4dfd7"
          roughness={0.88}
          metalness={0.04}
        />
      </mesh>

      {/* Architectural Baseboard Trim */}
      <mesh position={[0, 0.05, 0.002]} receiveShadow>
        <boxGeometry args={[4.22, 0.10, 0.02]} />
        <meshStandardMaterial color="#1a1918" roughness={0.5} metalness={0.4} />
      </mesh>

      {/* Top Cap Trim */}
      <mesh position={[0, 2.805, -0.05]} receiveShadow>
        <boxGeometry args={[4.22, 0.03, 0.12]} />
        <meshStandardMaterial color="#22201e" roughness={0.4} metalness={0.5} />
      </mesh>

      {/* 1. Cinematic Poster (Left) */}
      <FramedPoster
        poster={p1}
        position={[-1.25, 1.55, 0.02]}
        scale={1.0}
      />

      {/* 2. Editorial Poster (Center) */}
      <FramedPoster
        poster={p2}
        position={[0.0, 1.55, 0.02]}
        scale={1.05}
      />

      {/* 3. Typography Poster (Right) */}
      <FramedPoster
        poster={p3}
        position={[1.25, 1.55, 0.02]}
        scale={1.0}
      />
    </group>
  );
}
