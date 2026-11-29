'use client';

import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { loadPanorama } from '@/lib/hdr';
import { getResponsiveFov } from '@/lib/responsiveFov';

// Exact equirectangular position of the wall clock under the AC in studio_merged_4k.exr (4096x2048)
const CLOCK_U = 2376.5 / 4096;
const CLOCK_V = 1 - 883.5 / 2048;
const CLOCK_PHI = (CLOCK_U - 0.5) * Math.PI * 2;
const CLOCK_THETA = (CLOCK_V - 0.5) * Math.PI;
const CLOCK_DIST = 20;
const CLOCK_RADIUS = CLOCK_DIST * ((26 / 2048) * Math.PI);
const CLOCK_POS = [
  CLOCK_DIST * Math.cos(CLOCK_THETA) * Math.cos(CLOCK_PHI),
  CLOCK_DIST * Math.sin(CLOCK_THETA),
  CLOCK_DIST * Math.cos(CLOCK_THETA) * Math.sin(CLOCK_PHI),
];

function drawClockFace(ctx, size) {
  const r = size / 2;
  ctx.clearRect(0, 0, size, size);

  ctx.save();
  ctx.beginPath();
  ctx.arc(r, r, r - 4, 0, Math.PI * 2);
  ctx.clip();

  // Deep midnight-blue & slate dial matching the studio wall clock aesthetic
  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, '#101d35');
  grad.addColorStop(0.55, '#1d365d');
  grad.addColorStop(1, '#15181c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle soft highlight band across dial
  const glow = ctx.createRadialGradient(r * 1.1, r * 0.9, 10, r, r, r);
  glow.addColorStop(0, 'rgba(210, 232, 255, 0.22)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, size, size);

  // Hour numbers
  ctx.fillStyle = '#f3efe8';
  ctx.font = `600 ${Math.round(size * 0.095)}px "Inter Tight", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let h = 1; h <= 12; h++) {
    const a = (h * Math.PI) / 6 - Math.PI / 2;
    const nr = r * 0.78;
    ctx.fillText(String(h), r + Math.cos(a) * nr, r + Math.sin(a) * nr);
  }

  // Real-time hands
  const now = new Date();
  const sec = now.getSeconds() + now.getMilliseconds() / 1000;
  const min = now.getMinutes() + sec / 60;
  const hr = (now.getHours() % 12) + min / 60;

  // Hour hand
  const ha = (hr * Math.PI) / 6 - Math.PI / 2;
  ctx.strokeStyle = '#f3efe8';
  ctx.lineWidth = size * 0.036;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(r, r);
  ctx.lineTo(r + Math.cos(ha) * (r * 0.48), r + Math.sin(ha) * (r * 0.48));
  ctx.stroke();

  // Minute hand
  const ma = (min * Math.PI) / 30 - Math.PI / 2;
  ctx.lineWidth = size * 0.024;
  ctx.beginPath();
  ctx.moveTo(r, r);
  ctx.lineTo(r + Math.cos(ma) * (r * 0.68), r + Math.sin(ma) * (r * 0.68));
  ctx.stroke();

  // Second hand (10PIXELS accent)
  const sa = (sec * Math.PI) / 30 - Math.PI / 2;
  ctx.strokeStyle = '#e6321f';
  ctx.lineWidth = size * 0.012;
  ctx.beginPath();
  ctx.moveTo(r - Math.cos(sa) * (r * 0.14), r - Math.sin(sa) * (r * 0.14));
  ctx.lineTo(r + Math.cos(sa) * (r * 0.74), r + Math.sin(sa) * (r * 0.74));
  ctx.stroke();

  // Center pin
  ctx.fillStyle = '#f3efe8';
  ctx.beginPath();
  ctx.arc(r, r, size * 0.032, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // Thin dark bezel rim
  ctx.strokeStyle = 'rgba(10, 14, 22, 0.8)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(r, r, r - 4, 0, Math.PI * 2);
  ctx.stroke();
}

function StudioWallClock({ active }) {
  const meshRef = useRef(null);
  const { invalidate } = useThree();

  const { tex, canvas, ctx } = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const g = c.getContext('2d');
    drawClockFace(g, 256);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return { tex: t, canvas: c, ctx: g };
  }, []);

  useEffect(() => {
    if (meshRef.current) {
      meshRef.current.lookAt(0, 0, 0);
    }
    return () => {
      tex.dispose();
    };
  }, [tex]);

  useEffect(() => {
    if (!active) return;
    drawClockFace(ctx, canvas.width);
    tex.needsUpdate = true;
    invalidate();
    const id = setInterval(() => {
      drawClockFace(ctx, canvas.width);
      tex.needsUpdate = true;
      invalidate();
    }, 1000);
    return () => clearInterval(id);
  }, [active, ctx, canvas, tex, invalidate]);

  return (
    <mesh ref={meshRef} position={CLOCK_POS} scale={[0.96, 1, 1]}>
      <circleGeometry args={[CLOCK_RADIUS, 48]} />
      <meshBasicMaterial map={tex} transparent toneMapped={false} />
    </mesh>
  );
}

/**
 * The 4K studio EXR as a true 360° panorama. The camera sits at the centre of the sphere;
 * scroll progress (0..1) turns it through a full revolution, and the pointer adds a slight look-around.
 */
function Panorama({ progress, active }) {
  const { scene, camera, size, invalidate } = useThree();
  const yaw = useRef(0);
  const look = useRef({ x: 0, y: 0, tx: 0, ty: 0 });

  useEffect(() => {
    const aspect = size.width / Math.max(1, size.height);
    const nextFov = getResponsiveFov(62, aspect, 90);
    if (Math.abs(camera.fov - nextFov) > 0.1) {
      camera.fov = nextFov;
      camera.updateProjectionMatrix();
      invalidate();
    }
  }, [camera, size.width, size.height, invalidate]);

  useEffect(() => {
    if (active) invalidate();
  }, [active, invalidate]);

  useEffect(() => {
    let alive = true;
    loadPanorama().then((tex) => {
      if (alive && tex) {
        scene.background = tex;
        invalidate();
      }
    });
    const move = (e) => {
      look.current.tx = e.clientX / window.innerWidth - 0.5;
      look.current.ty = e.clientY / window.innerHeight - 0.5;
      invalidate();
    };
    const onScroll = () => invalidate();
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      alive = false;
      scene.background = null;
      window.removeEventListener('pointermove', move);
      window.removeEventListener('scroll', onScroll);
    };
  }, [scene, invalidate]);

  useFrame((_, dt) => {
    const k = Math.min(1, dt * 5);
    const targetYaw = progress.current * (Math.PI * 0.85);
    const dy = targetYaw - yaw.current;
    yaw.current += dy * k;
    const l = look.current;
    const dx = l.tx - l.x;
    const dvy = l.ty - l.y;
    l.x += dx * k * 0.6;
    l.y += dvy * k * 0.6;
    camera.rotation.order = 'YXZ';
    camera.rotation.y = -yaw.current - l.x * 0.14 - 0.55;
    camera.rotation.x = -l.y * 0.07;

    if (Math.abs(dy) > 0.0005 || Math.abs(dx) > 0.0005 || Math.abs(dvy) > 0.0005) {
      invalidate();
    }
  });

  return null;
}

export default function HeroPanorama({ progress, active }) {
  return (
    <Canvas
      dpr={0.85}
      frameloop={active ? 'demand' : 'never'}
      camera={{ fov: 62, near: 0.1, far: 100, position: [0, 0, 0] }}
      gl={{ antialias: false, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 0.95, powerPreference: 'high-performance' }}
      style={{ position: 'absolute', inset: 0 }}
    >
      <Panorama progress={progress} active={active} />
      <StudioWallClock active={active} />
    </Canvas>
  );
}
