'use client';

import { useRef, useEffect } from 'react';
import * as THREE from 'three';

/**
 * Creative Photography Studio Lighting Rig
 * Complements the Christmas Studio EXR with authentic directional keys,
 * gallery accent illumination, and soft ambient bounce.
 */
export default function StudioLighting() {
  const octaboxTargetRef = useRef();
  const galleryTargetRef = useRef();
  const octaboxLightRef = useRef();
  const galleryLightRef = useRef();

  useEffect(() => {
    if (octaboxLightRef.current && octaboxTargetRef.current) {
      octaboxLightRef.current.target = octaboxTargetRef.current;
    }
    if (galleryLightRef.current && galleryTargetRef.current) {
      galleryLightRef.current.target = galleryTargetRef.current;
    }
  }, []);

  return (
    <group name="studio-lighting">
      {/* Target points for directional studio lights */}
      <group ref={octaboxTargetRef} position={[0.0, 0.75, -0.3]} />
      <group ref={galleryTargetRef} position={[0.0, 1.8, -2.5]} />

      {/* Soft Architectural Ambient Fill */}
      <ambientLight intensity={0.55} color="#f4f2ee" />

      {/* 1. Overhead Luminous Ceiling Wash onto Sofa & Floor */}
      <directionalLight
        position={[0, 4.2, 1.2]}
        intensity={1.35}
        color="#f6f4ef"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0002}
      />

      {/* 2. Warm Key Light on Center Leather Sofa */}
      <spotLight
        ref={octaboxLightRef}
        position={[-2.2, 2.8, 1.8]}
        intensity={3.0}
        angle={0.75}
        penumbra={0.85}
        color="#fff0dc"
        castShadow={false}
      />

      {/* 3. Floor Lamp Warm Pool (Right side of Sofa) */}
      <pointLight
        position={[2.25, 1.55, -1.45]}
        intensity={2.4}
        distance={4.5}
        decay={2}
        color="#ffd7a3"
      />

      {/* 4. Subtle Red/Warm Back-Panel Bounce */}
      <pointLight
        ref={galleryLightRef}
        position={[0.0, 1.9, -1.8]}
        intensity={1.4}
        distance={4.8}
        decay={2}
        color="#ff6b4a"
      />

      {/* 5. Cool Rim Separation */}
      <directionalLight
        position={[4.0, 2.5, 2.0]}
        intensity={0.55}
        color="#dce6f5"
      />
    </group>
  );
}
