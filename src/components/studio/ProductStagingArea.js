'use client';

/**
 * Dedicated Studio Product Photography Staging Area
 * Uses lightweight procedural 3D cosmetic packaging primitives (<500 polys)
 * instead of the 66.6MB / 1.15M-poly asset so the studio stays 60fps.
 */
export default function ProductStagingArea({
  position = [0.60, 0, -1.60],
  rotation = [0, -0.20, 0]
}) {
  return (
    <group position={position} rotation={rotation} name="product-photography-stage">
      {/* Architectural Matte Pedestal / Display Plinth */}
      <mesh position={[0, 0.425, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.325, 0.35, 0.85, 36]} />
        <meshStandardMaterial color="#1c1a18" roughness={0.7} metalness={0.2} />
      </mesh>

      {/* Pedestal Top Polished Inset */}
      <mesh position={[0, 0.851, 0]} receiveShadow>
        <cylinderGeometry args={[0.31, 0.31, 0.006, 36]} />
        <meshStandardMaterial color="#282624" roughness={0.25} metalness={0.65} />
      </mesh>

      {/* Pedestal Base Collar Accent */}
      <mesh position={[0, 0.02, 0]} receiveShadow>
        <cylinderGeometry args={[0.365, 0.365, 0.04, 36]} />
        <meshStandardMaterial color="#121110" roughness={0.5} metalness={0.4} />
      </mesh>

      {/* Lightweight Cosmetic Packaging Trio on Pedestal (Y = 0.854) */}
      <group position={[0, 0.854, 0]}>
        {/* Matte Amber Glass Bottle + Brushed Brass Cap */}
        <mesh position={[-0.06, 0.11, -0.02]}>
          <cylinderGeometry args={[0.048, 0.052, 0.22, 24]} />
          <meshStandardMaterial color="#2a1e16" roughness={0.18} metalness={0.25} />
        </mesh>
        <mesh position={[-0.06, 0.245, -0.02]}>
          <cylinderGeometry args={[0.028, 0.028, 0.05, 20]} />
          <meshStandardMaterial color="#d4a373" roughness={0.25} metalness={0.85} />
        </mesh>

        {/* Minimalist Cream Jar */}
        <mesh position={[0.08, 0.045, 0.04]}>
          <cylinderGeometry args={[0.055, 0.055, 0.09, 24]} />
          <meshStandardMaterial color="#e8e2d8" roughness={0.3} metalness={0.1} />
        </mesh>
        <mesh position={[0.08, 0.098, 0.04]}>
          <cylinderGeometry args={[0.056, 0.056, 0.018, 24]} />
          <meshStandardMaterial color="#1a1918" roughness={0.4} metalness={0.6} />
        </mesh>

        {/* Sleek Packaging Box */}
        <mesh position={[0.02, 0.09, -0.09]} rotation={[0, 0.35, 0]}>
          <boxGeometry args={[0.09, 0.18, 0.07]} />
          <meshStandardMaterial color="#171615" roughness={0.6} metalness={0.15} />
        </mesh>
      </group>
    </group>
  );
}
