'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import * as THREE from 'three';
import StudioScene from '@/components/studio/StudioScene';

/**
 * Procedural 3D Robot with glowing visor, articulated arms, and thrusters.
 */
function ProceduralRobot({ robotRef, isWaving }) {
  const leftArmRef = useRef();
  const rightArmRef = useRef();
  const headRef = useRef();
  const thrusterRef = useRef();

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (headRef.current) {
      headRef.current.rotation.y = Math.sin(t * 1.5) * 0.15;
    }
    if (thrusterRef.current) {
      thrusterRef.current.scale.y = 0.8 + Math.sin(t * 25) * 0.25;
    }
    if (rightArmRef.current) {
      if (isWaving) {
        rightArmRef.current.rotation.z = -2.3 + Math.sin(t * 8) * 0.45;
      } else {
        rightArmRef.current.rotation.z = -0.2 + Math.sin(t * 2) * 0.08;
      }
    }
    if (leftArmRef.current) {
      leftArmRef.current.rotation.z = 0.2 - Math.sin(t * 2) * 0.08;
    }
  });

  return (
    <group ref={robotRef} position={[0, 1.8, 22]} scale={0.45}>
      {/* Head */}
      <group ref={headRef} position={[0, 1.35, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.75, 0.55, 0.65]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.85} roughness={0.2} />
        </mesh>
        {/* Visor */}
        <mesh position={[0, 0.02, 0.33]}>
          <boxGeometry args={[0.6, 0.24, 0.05]} />
          <meshStandardMaterial color="#0f172a" metalness={0.9} roughness={0.1} />
        </mesh>
        {/* Glowing Eyes */}
        <mesh position={[-0.14, 0.02, 0.36]}>
          <sphereGeometry args={[0.06, 16, 16]} />
          <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={3} />
        </mesh>
        <mesh position={[0.14, 0.02, 0.36]}>
          <sphereGeometry args={[0.06, 16, 16]} />
          <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={3} />
        </mesh>
        {/* Antenna */}
        <mesh position={[0, 0.4, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.3, 8]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.57, 0]}>
          <sphereGeometry args={[0.055, 16, 16]} />
          <meshStandardMaterial color="#d4a373" emissive="#d4a373" emissiveIntensity={2.5} />
        </mesh>
      </group>

      {/* Torso */}
      <mesh position={[0, 0.55, 0]} castShadow>
        <cylinderGeometry args={[0.45, 0.34, 0.95, 16]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.25} />
      </mesh>
      {/* Chest Core */}
      <mesh position={[0, 0.62, 0.4]}>
        <cylinderGeometry args={[0.14, 0.14, 0.08, 24]} rotation={[Math.PI / 2, 0, 0]} />
        <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={2.2} />
      </mesh>

      {/* Left Arm */}
      <group ref={leftArmRef} position={[-0.55, 0.85, 0]}>
        <mesh position={[0, -0.3, 0]} castShadow>
          <capsuleGeometry args={[0.1, 0.45, 8, 12]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.3} />
        </mesh>
      </group>

      {/* Right Arm */}
      <group ref={rightArmRef} position={[0.55, 0.85, 0]}>
        <mesh position={[0, -0.3, 0]} castShadow>
          <capsuleGeometry args={[0.1, 0.45, 8, 12]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.3} />
        </mesh>
      </group>

      {/* Thruster Flame */}
      <mesh ref={thrusterRef} position={[0, -0.15, 0]}>
        <coneGeometry args={[0.22, 0.7, 16]} rotation={[Math.PI, 0, 0]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.85} />
      </mesh>
    </group>
  );
}

/**
 * Earth with oceans, green nature continents, mountains, and clouds.
 */
function EarthNatureGroup({ visible, groupRef }) {
  const earthRef = useRef();
  const cloudsRef = useRef();

  const trees = useMemo(() => {
    const items = [];
    for (let i = 0; i < 14; i++) {
      const phi = (i / 14) * Math.PI * 2;
      const theta = 0.6 + (i % 3) * 0.35;
      const r = 1.65;
      items.push([
        r * Math.sin(theta) * Math.cos(phi),
        r * Math.cos(theta),
        r * Math.sin(theta) * Math.sin(phi),
      ]);
    }
    return items;
  }, []);

  useFrame((_, delta) => {
    if (!visible) return;
    if (earthRef.current) earthRef.current.rotation.y += delta * 0.35;
    if (cloudsRef.current) cloudsRef.current.rotation.y += delta * 0.48;
  });

  if (!visible) return null;

  return (
    <group ref={groupRef} position={[0, 1.5, 6]}>
      <group ref={earthRef}>
        {/* Ocean */}
        <mesh>
          <sphereGeometry args={[1.6, 48, 48]} />
          <meshStandardMaterial color="#0ea5e9" roughness={0.35} metalness={0.1} />
        </mesh>
        {/* Continents / Green Nature */}
        <mesh position={[0.35, 0.25, 1.15]} scale={[1.1, 0.9, 0.7]}>
          <sphereGeometry args={[0.65, 24, 24]} />
          <meshStandardMaterial color="#16a34a" roughness={0.8} />
        </mesh>
        <mesh position={[-0.85, -0.2, 0.95]} scale={[0.9, 1.1, 0.7]}>
          <sphereGeometry args={[0.6, 24, 24]} />
          <meshStandardMaterial color="#15803d" roughness={0.8} />
        </mesh>
        <mesh position={[0.7, -0.5, -1.0]} scale={[1.0, 0.8, 0.8]}>
          <sphereGeometry args={[0.7, 24, 24]} />
          <meshStandardMaterial color="#22c55e" roughness={0.8} />
        </mesh>
        {/* Nature Trees / Mountains */}
        {trees.map((pos, idx) => (
          <mesh key={idx} position={pos}>
            <coneGeometry args={[0.09, 0.28, 6]} />
            <meshStandardMaterial color={idx % 2 === 0 ? '#14532d' : '#65a30d'} />
          </mesh>
        ))}
      </group>

      {/* Atmosphere / Clouds */}
      <mesh ref={cloudsRef}>
        <sphereGeometry args={[1.76, 32, 32]} />
        <meshStandardMaterial color="#ffffff" transparent opacity={0.22} wireframe />
      </mesh>
    </group>
  );
}

/**
 * Studio glass window that shatters when the robot breaks through.
 */
function BreakableGlassWindow({ broken }) {
  const shardsRef = useRef([]);
  const shards = useMemo(() => {
    return Array.from({ length: 18 }, (_, i) => ({
      x: ((i % 6) - 2.5) * 0.45,
      y: (Math.floor(i / 6) - 1) * 0.55 + 1.4,
      vx: ((i % 5) - 2) * 1.4,
      vy: (Math.random() - 0.2) * 2.2,
      vz: -2.5 - Math.random() * 3.5,
      rx: (Math.random() - 0.5) * 6,
      ry: (Math.random() - 0.5) * 6,
    }));
  }, []);

  useFrame((_, delta) => {
    if (!broken) return;
    shardsRef.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const s = shards[idx];
      mesh.position.x += s.vx * delta;
      mesh.position.y += s.vy * delta;
      mesh.position.z += s.vz * delta;
      s.vy -= 4.5 * delta; // gravity
      mesh.rotation.x += s.rx * delta;
      mesh.rotation.y += s.ry * delta;
    });
  });

  if (!broken) {
    return (
      <mesh position={[0, 1.45, 2.2]}>
        <boxGeometry args={[3.2, 2.2, 0.06]} />
        <meshPhysicalMaterial
          color="#bae6fd"
          transparent
          opacity={0.35}
          roughness={0.05}
          metalness={0.1}
          transmission={0.6}
        />
      </mesh>
    );
  }

  return (
    <group>
      {shards.map((s, i) => (
        <mesh
          key={i}
          ref={(el) => {
            shardsRef.current[i] = el;
          }}
          position={[s.x, s.y, 2.2]}
        >
          <tetrahedronGeometry args={[0.24, 0]} />
          <meshStandardMaterial color="#e0f2fe" transparent opacity={0.75} metalness={0.4} roughness={0.1} />
        </mesh>
      ))}
    </group>
  );
}

export default function RobotJourney({ onStageChange, replaySignal = 0 }) {
  const robotRef = useRef();
  const earthGroupRef = useRef();
  const elapsedRef = useRef(0);
  const stageRef = useRef('space');
  const [stage, setStage] = useState('space'); // space -> earth -> approach -> smash -> welcome

  const updateStage = (next) => {
    if (stageRef.current === next) return;
    stageRef.current = next;
    setStage(next);
    if (onStageChange) onStageChange(next);
  };

  useEffect(() => {
    if (replaySignal === 0) return;
    elapsedRef.current = 0;
    updateStage('space');
    if (robotRef.current) {
      robotRef.current.position.set(0, 1.8, 22);
      robotRef.current.rotation.set(0, 0, 0);
    }
  }, [replaySignal]);

  useFrame((_, delta) => {
    elapsedRef.current += delta;
    const t = elapsedRef.current;
    const r = robotRef.current;
    if (!r) return;

    if (t < 3.5) {
      updateStage('space');
      // Fly from deep space toward Earth
      const p = t / 3.5;
      r.position.z = THREE.MathUtils.lerp(22, 8.5, p);
      r.position.y = 1.8 + Math.sin(t * 2) * 0.25;
      r.rotation.y = Math.PI; // Facing forward (-Z)
    } else if (t < 8.5) {
      updateStage('earth');
      // Orbit around Earth showing nature
      const p = (t - 3.5) / 5.0;
      const angle = p * Math.PI * 1.4;
      r.position.x = Math.sin(angle) * 2.8;
      r.position.z = 6 + Math.cos(angle) * 2.8;
      r.position.y = 1.6 + Math.sin(p * Math.PI * 2) * 0.4;
      r.lookAt(0, 1.5, 6);
    } else if (t < 11.0) {
      updateStage('approach');
      // Zoom toward the studio glass window
      const p = (t - 8.5) / 2.5;
      r.position.x = THREE.MathUtils.lerp(r.position.x, 0, delta * 3);
      r.position.y = THREE.MathUtils.lerp(r.position.y, 1.45, delta * 3);
      r.position.z = THREE.MathUtils.lerp(6, 2.3, p);
      r.rotation.set(0, Math.PI, 0);
    } else if (t < 12.6) {
      updateStage('smash');
      // Smash through glass into the studio
      const p = (t - 11.0) / 1.6;
      r.position.z = THREE.MathUtils.lerp(2.3, -0.6, p);
      r.position.y = 1.35 + Math.sin(p * Math.PI) * 0.2;
      r.rotation.y = THREE.MathUtils.lerp(Math.PI, 0, p); // Turn around to face camera
    } else {
      updateStage('welcome');
      // Hover gently inside 10Pixels Studio and greet
      r.position.x = 0;
      r.position.z = -0.6;
      r.position.y = 1.35 + Math.sin(t * 2.5) * 0.08;
      r.rotation.y = 0;
    }
  });

  return (
    <group>
      {/* Existing 10Pixels Studio Scene */}
      <StudioScene />

      {/* Space Starfield */}
      {stage !== 'welcome' && (
        <Stars radius={80} depth={40} count={3500} factor={3.5} saturation={0} fade />
      )}

      {/* Earth & Nature Showcase */}
      <EarthNatureGroup visible={stage === 'space' || stage === 'earth'} groupRef={earthGroupRef} />

      {/* Studio Glass Window (breaks when robot enters) */}
      {(stage === 'approach' || stage === 'smash') && (
        <BreakableGlassWindow broken={stage === 'smash'} />
      )}

      {/* Our Procedural 3D Robot */}
      <ProceduralRobot robotRef={robotRef} isWaving={stage === 'welcome'} />
    </group>
  );
}
