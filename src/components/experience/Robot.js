'use client';

import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;

/**
 * RobotModel: procedural 3D robot built with Three.js primitives.
 *
 * Props
 *  state    ref whose .current is { fly, dive, wave, burn } (all 0..1):
 *             fly   1 = flying away (-Z), 0 = turned around facing the camera (+Z)
 *             dive  1 = head-first steep orbital dive toward Earth, 0 = upright
 *             wave  1 = right arm raised and waving, head tilts
 *             burn  thruster flame intensity
 *  fly/dive/wave/burn  static fallbacks
 *  onGreet  called once each time `wave` rises above 0.5
 *  scale    overall scale (default 1.15)
 */
export default function RobotModel({ state, fly = 0, dive = 0, wave = 0, burn = 0.3, onGreet, scale = 1.15 }) {
  const root = useRef();
  const arm = useRef();
  const armL = useRef();
  const head = useRef();
  const eyes = useRef();
  const smile = useRef();
  const cheeks = useRef();
  const flame = useRef();
  const light = useRef();
  const greeted = useRef(false);
  const mouse = useRef({ x: 0, y: 0, sx: 0, sy: 0, speed: 0 });

  useEffect(() => {
    const onMove = (e) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      const dx = nx - mouse.current.x;
      const dy = ny - mouse.current.y;
      mouse.current.speed = Math.min(1, mouse.current.speed + Math.hypot(dx, dy) * 2.5);
      mouse.current.x = nx;
      mouse.current.y = ny;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime;
    const s = state?.current ?? { fly, dive, wave, burn };
    const f = clamp(s.fly);
    const d = clamp(s.dive ?? 0);
    const w = clamp(s.wave);
    const b = clamp(s.burn);

    // Smooth mouse tracking + activity decay
    const m = mouse.current;
    const follow = Math.min(1, delta * 7);
    m.sx = lerp(m.sx, m.x, follow);
    m.sy = lerp(m.sy, m.y, follow);
    m.speed = Math.max(0, m.speed - delta * 1.4);

    // Joy level rises when waving/greeting or interacting with mouse
    const joy = clamp(Math.max(w, m.speed * 0.7) * (1 - f * 0.7));
    const happyBounce = Math.abs(Math.sin(t * 4.8)) * 0.085 * joy;

    // Subtle organic hover/turbulence + cheerful bounce
    const vib = d * 0.035 * Math.sin(t * 38);
    root.current.position.set(
      Math.sin(t * 0.8) * 0.22 * f + vib,
      Math.sin(t * 1.6) * 0.12 + happyBounce,
      0
    );

    // Head-first pitch toward Earth during dive; turns slightly toward mouse when facing user
    const forwardPitch = 0.16 * f + 0.92 * d;
    const facing = 1 - f;
    root.current.rotation.set(
      forwardPitch,
      Math.PI * f + Math.sin(t * 0.5) * 0.04 + m.sx * 0.24 * facing,
      Math.sin(t * 0.8) * 0.14 * f
    );

    // Arms: swept back aerodynamically during dive, relaxed in flight, right arm waves happily
    const diveArmSweep = -0.55 * d;
    arm.current.rotation.z = lerp(0.3 + diveArmSweep, 2.65 + Math.sin(t * 10) * 0.35, w);
    arm.current.rotation.x = -0.35 * d * (1 - w);

    armL.current.rotation.z = -0.3 - Math.sin(t * 1.4) * 0.08 - f * 0.45 + 0.4 * d - Math.sin(t * 5) * 0.14 * joy;
    armL.current.rotation.x = -0.35 * d;

    // Head follows mouse smoothly and tilts cheerfully when happy
    head.current.rotation.x = lerp(-0.25 * d, -m.sy * 0.38, facing);
    head.current.rotation.y = m.sx * 0.58 * facing;
    head.current.rotation.z = Math.sin(t * 2.6) * 0.12 * joy;

    // Eyes look toward mouse and squint happily when joyful
    eyes.current.position.x = m.sx * 0.045 * facing;
    eyes.current.position.y = 0.02 + m.sy * 0.035 * facing;
    const blink = Math.sin(t * 1.1) > 0.985 ? 0.1 : 1;
    eyes.current.scale.y = blink * lerp(1, 0.78, joy);

    // Happy smile & rosy cheeks glow when greeting or following mouse
    if (smile.current) {
      smile.current.scale.setScalar(lerp(0.65, 1.15, joy));
      smile.current.material.emissiveIntensity = lerp(1.2, 3.2, joy);
    }
    if (cheeks.current) {
      cheeks.current.children.forEach((c) => {
        c.material.opacity = lerp(0.15, 0.85, joy);
      });
    }

    // Thruster flame scales up dramatically during dive & window breach
    const flameScale = b * (1 + d * 0.75) * (1 + Math.sin(t * 34) * 0.2);
    flame.current.scale.set(1 + d * 0.25, flameScale, 1 + d * 0.25);
    light.current.intensity = 5 * b * (1 + d * 0.8);

    if (w > 0.5 && !greeted.current) { greeted.current = true; onGreet?.(); }
    if (w < 0.1) greeted.current = false;
  });

  const white = '#f1efea';
  const dark = '#1a1b20';
  return (
    <group ref={root} scale={scale}>
      {/* body + glowing belt */}
      <mesh><capsuleGeometry args={[0.42, 0.55, 8, 24]} /><meshStandardMaterial color={white} roughness={0.35} metalness={0.25} /></mesh>
      <mesh position={[0, 0.06, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.43, 0.035, 12, 48]} /><meshStandardMaterial color="#ff402b" emissive="#ff402b" emissiveIntensity={2} />
      </mesh>

      {/* head: shell, visor, eyes, ear pods, antenna */}
      <group ref={head} position={[0, 0.98, 0]}>
        <mesh scale={[1.08, 0.95, 1]}><sphereGeometry args={[0.46, 40, 40]} /><meshStandardMaterial color={white} roughness={0.3} metalness={0.25} /></mesh>
        <mesh position={[0, 0, 0.26]} scale={[1, 0.62, 0.6]}><sphereGeometry args={[0.4, 40, 40]} /><meshStandardMaterial color="#0d0e12" roughness={0.1} metalness={0.9} /></mesh>
        <group ref={eyes} position={[0, 0.02, 0.47]}>
          <mesh position={[-0.14, 0, 0]}><capsuleGeometry args={[0.045, 0.08, 4, 10]} /><meshStandardMaterial color="#7cf6ff" emissive="#7cf6ff" emissiveIntensity={3} /></mesh>
          <mesh position={[0.14, 0, 0]}><capsuleGeometry args={[0.045, 0.08, 4, 10]} /><meshStandardMaterial color="#7cf6ff" emissive="#7cf6ff" emissiveIntensity={3} /></mesh>
        </group>
        {/* Happy glowing smile */}
        <mesh ref={smile} position={[0, -0.07, 0.47]} rotation={[0, 0, Math.PI]}>
          <torusGeometry args={[0.09, 0.016, 8, 24, Math.PI]} />
          <meshStandardMaterial color="#7cf6ff" emissive="#7cf6ff" emissiveIntensity={2.5} />
        </mesh>
        {/* Rosy happy cheeks */}
        <group ref={cheeks} position={[0, -0.05, 0.44]}>
          <mesh position={[-0.22, 0, 0]}><sphereGeometry args={[0.036, 12, 12]} /><meshBasicMaterial color="#ff7eb6" transparent opacity={0.4} /></mesh>
          <mesh position={[0.22, 0, 0]}><sphereGeometry args={[0.036, 12, 12]} /><meshBasicMaterial color="#ff7eb6" transparent opacity={0.4} /></mesh>
        </group>
        {[-0.5, 0.5].map((x) => (
          <mesh key={x} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.1, 0.1, 0.12, 24]} /><meshStandardMaterial color={dark} roughness={0.3} metalness={0.8} /></mesh>
        ))}
        <mesh position={[0, 0.62, 0]}><cylinderGeometry args={[0.014, 0.014, 0.34, 8]} /><meshStandardMaterial color={dark} metalness={0.8} roughness={0.3} /></mesh>
        <mesh position={[0, 0.82, 0]}><sphereGeometry args={[0.055, 16, 16]} /><meshStandardMaterial color="#ff402b" emissive="#ff402b" emissiveIntensity={2.5} /></mesh>
      </group>

      {/* arms: right one waves */}
      <group ref={arm} position={[0.55, 0.32, 0]}>
        <mesh position={[0, -0.3, 0]}><capsuleGeometry args={[0.1, 0.42, 6, 12]} /><meshStandardMaterial color={white} roughness={0.35} metalness={0.25} /></mesh>
        <mesh position={[0, -0.66, 0]}><sphereGeometry args={[0.12, 20, 20]} /><meshStandardMaterial color={dark} roughness={0.3} metalness={0.8} /></mesh>
      </group>
      <group ref={armL} position={[-0.55, 0.32, 0]}>
        <mesh position={[0, -0.3, 0]}><capsuleGeometry args={[0.1, 0.42, 6, 12]} /><meshStandardMaterial color={white} roughness={0.35} metalness={0.25} /></mesh>
        <mesh position={[0, -0.66, 0]}><sphereGeometry args={[0.12, 20, 20]} /><meshStandardMaterial color={dark} roughness={0.3} metalness={0.8} /></mesh>
      </group>

      {/* thruster: nozzle, additive flame, warm light */}
      <mesh position={[0, -0.78, 0]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.2, 0.3, 24]} /><meshStandardMaterial color={dark} metalness={0.8} roughness={0.3} /></mesh>
      <mesh ref={flame} position={[0, -1.12, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.15, 0.55, 24]} />
        <meshBasicMaterial color="#ff9a3c" transparent opacity={0.85} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
      <pointLight ref={light} position={[0, -1.1, 0]} color="#ff8a3c" intensity={5} distance={10} />
    </group>
  );
}
