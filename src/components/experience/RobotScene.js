'use client';

import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { loadPanorama } from '@/lib/hdr';
import { audio } from '@/lib/audio';
import { robotZ, robotY, divePitch, WINDOW_Z, SHARD_RUN, DIVE_END, TRAVEL_END } from '@/lib/robotPath';
import { getResponsiveFov } from '@/lib/responsiveFov';
import RobotModel from './Robot';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t) => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------------------------------------------------------------- procedural Earth texture (continents, oceans, clouds) */
function createEarthTextures() {
  const w = 1024, h = 512;
  const surfaceCanvas = document.createElement('canvas');
  surfaceCanvas.width = w;
  surfaceCanvas.height = h;
  const ctx = surfaceCanvas.getContext('2d');

  // Deep ocean gradient
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#0b2d5e');
  grad.addColorStop(0.2, '#10498f');
  grad.addColorStop(0.5, '#1764b8');
  grad.addColorStop(0.8, '#10498f');
  grad.addColorStop(1, '#0b2d5e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Procedural continents & islands
  const r = rng(4209);
  for (let c = 0; c < 18; c++) {
    const cx = r() * w;
    const cy = h * 0.18 + r() * h * 0.64;
    const blobs = 16 + Math.floor(r() * 18);
    for (let b = 0; b < blobs; b++) {
      const bx = cx + (r() - 0.5) * 140;
      const by = cy + (r() - 0.5) * 75;
      const rad = 14 + r() * 34;
      const g = ctx.createRadialGradient(bx, by, rad * 0.15, bx, by, rad);
      g.addColorStop(0, r() > 0.35 ? '#3c7a47' : '#8b8356');
      g.addColorStop(0.7, '#2b5e38');
      g.addColorStop(1, 'rgba(43,94,56,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(bx, by, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Polar ice caps
  ctx.fillStyle = 'rgba(235, 245, 255, 0.85)';
  ctx.fillRect(0, 0, w, 26);
  ctx.fillRect(0, h - 26, w, 26);

  // Cloud layer canvas
  const cloudCanvas = document.createElement('canvas');
  cloudCanvas.width = w;
  cloudCanvas.height = h;
  const cctx = cloudCanvas.getContext('2d');
  cctx.clearRect(0, 0, w, h);

  for (let i = 0; i < 240; i++) {
    const x = r() * w;
    const y = r() * h;
    const rx = 20 + r() * 75;
    const ry = 5 + r() * 16;
    const rot = (r() - 0.5) * 0.45;
    cctx.save();
    cctx.translate(x, y);
    cctx.rotate(rot);
    const cg = cctx.createRadialGradient(0, 0, 2, 0, 0, rx);
    cg.addColorStop(0, 'rgba(255,255,255,0.62)');
    cg.addColorStop(0.6, 'rgba(240,248,255,0.28)');
    cg.addColorStop(1, 'rgba(255,255,255,0)');
    cctx.fillStyle = cg;
    cctx.beginPath();
    cctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    cctx.fill();
    cctx.restore();
  }

  const surfaceTex = new THREE.CanvasTexture(surfaceCanvas);
  surfaceTex.colorSpace = THREE.SRGBColorSpace;
  surfaceTex.wrapS = THREE.RepeatWrapping;

  const cloudTex = new THREE.CanvasTexture(cloudCanvas);
  cloudTex.wrapS = THREE.RepeatWrapping;

  return { surfaceTex, cloudTex };
}

/* ---------------------------------------------------------------- full panoramic Earth + atmosphere */
function Earth({ p }) {
  const group = useRef();
  const earthMesh = useRef();
  const cloudMesh = useRef();
  const atmoMat = useRef();
  const { surfaceTex, cloudTex } = useMemo(() => createEarthTextures(), []);

  useEffect(() => () => {
    surfaceTex.dispose();
    cloudTex.dispose();
  }, [surfaceTex, cloudTex]);

  useFrame(({ clock }) => {
    const pv = p.current;
    const t = clock.elapsedTime;
    if (earthMesh.current) earthMesh.current.rotation.y = t * 0.035 + 1.4;
    if (cloudMesh.current) cloudMesh.current.rotation.y = t * 0.052 + 1.4;

    // Earth fills the lower-center horizon in full view as the robot dives from orbit,
    // then recedes/fades smoothly as the robot enters Earth's atmosphere and crashes into the studio
    const fadeOut = 1 - smooth(clamp((pv - (DIVE_END - 0.05)) / 0.16));
    group.current.visible = fadeOut > 0.01;

    // Gentle approach scaling as robot dives closer to Earth
    const approach = smooth(clamp(pv / DIVE_END));
    const s = lerp(1.0, 1.32, approach);
    group.current.scale.setScalar(s);
    group.current.position.set(0, lerp(-26, -31, approach), lerp(-92, -84, approach));

    if (atmoMat.current) atmoMat.current.opacity = 0.34 * fadeOut;
    if (earthMesh.current) earthMesh.current.material.opacity = fadeOut;
    if (cloudMesh.current) cloudMesh.current.material.opacity = 0.85 * fadeOut;
  });

  return (
    <group ref={group} position={[0, -26, -92]}>
      {/* Main Earth globe */}
      <mesh ref={earthMesh}>
        <sphereGeometry args={[28, 64, 64]} />
        <meshStandardMaterial
          map={surfaceTex}
          roughness={0.62}
          metalness={0.08}
          transparent
        />
      </mesh>

      {/* Swirling cloud layer */}
      <mesh ref={cloudMesh}>
        <sphereGeometry args={[28.45, 64, 64]} />
        <meshStandardMaterial
          map={cloudTex}
          transparent
          opacity={0.85}
          depthWrite={false}
          roughness={0.9}
        />
      </mesh>

      {/* Glowing blue atmospheric limb halo */}
      <mesh>
        <sphereGeometry args={[29.6, 64, 64]} />
        <meshBasicMaterial
          ref={atmoMat}
          color="#58b4ff"
          transparent
          opacity={0.34}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

/* ---------------------------------------------------------------- stars + speed streaks */
function Stars({ p }) {
  const white = useRef();
  const dust = useRef();
  const { a, c, b } = useMemo(() => {
    const r = rng(7);
    const mk = (n, spread, tint) => {
      const pos = new Float32Array(n * 3);
      const col = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        pos[i * 3] = (r() - 0.5) * spread;
        pos[i * 3 + 1] = (r() - 0.5) * spread * 0.75 + 8;
        pos[i * 3 + 2] = 28 - r() * 220;
        const k = tint ? r() : 1;
        col[i * 3] = tint ? lerp(0.35, 1.0, k) : 1;
        col[i * 3 + 1] = tint ? lerp(0.65, 0.85, k) : 1;
        col[i * 3 + 2] = tint ? lerp(1.0, 0.95, k) : 1;
      }
      return { pos, col };
    };
    const s = mk(3400, 150, false);
    const d = mk(550, 100, true);
    return { a: s.pos, c: d.pos, b: d.col };
  }, []);

  useFrame(() => {
    const o = 1 - smooth(clamp((p.current - (DIVE_END - 0.04)) / 0.16));
    if (white.current) { white.current.opacity = o; white.current.visible = o > 0.01; }
    if (dust.current) { dust.current.opacity = o * 0.85; dust.current.visible = o > 0.01; }
  });

  return (
    <>
      <points frustumCulled={false}>
        <bufferGeometry><bufferAttribute attach="attributes-position" args={[a, 3]} /></bufferGeometry>
        <pointsMaterial ref={white} size={0.22} sizeAttenuation transparent depthWrite={false} color="#ffffff" />
      </points>
      <points frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[c, 3]} />
          <bufferAttribute attach="attributes-color" args={[b, 3]} />
        </bufferGeometry>
        <pointsMaterial ref={dust} size={0.7} sizeAttenuation transparent depthWrite={false} vertexColors blending={THREE.AdditiveBlending} />
      </points>
    </>
  );
}

/* ---------------------------------------------------------------- studio window wall + breakable glass */
const PW = 12, PH = 7.5, COLS = 11, ROWS = 7;

function buildShards(seed) {
  const r = rng(seed * 101 + 29);
  const pts = [];
  for (let j = 0; j <= ROWS; j++) {
    for (let i = 0; i <= COLS; i++) {
      const edge = i === 0 || j === 0 || i === COLS || j === ROWS;
      const x = (i / COLS - 0.5) * PW + (edge ? 0 : (r() - 0.5) * (PW / COLS) * 0.72);
      const y = (j / ROWS - 0.5) * PH + (edge ? 0 : (r() - 0.5) * (PH / ROWS) * 0.72);
      pts.push(new THREE.Vector2(x, y));
    }
  }
  const at = (i, j) => pts[j * (COLS + 1) + i];
  const tris = [];
  for (let j = 0; j < ROWS; j++) {
    for (let i = 0; i < COLS; i++) {
      const a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1), d = at(i, j + 1);
      if (r() > 0.5) { tris.push([a, b, c], [a, c, d]); } else { tris.push([a, b, d], [b, c, d]); }
    }
  }
  return tris.map((t) => {
    const cx = (t[0].x + t[1].x + t[2].x) / 3, cy = (t[0].y + t[1].y + t[2].y) / 3;
    const arr = new Float32Array(9);
    t.forEach((v, k) => { arr[k * 3] = v.x - cx; arr[k * 3 + 1] = v.y - cy; arr[k * 3 + 2] = 0; });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    geo.computeVertexNormals();
    const len = Math.hypot(cx, cy) || 1;
    const speed = 3.5 + r() * 10.5;
    return {
      geo, cx, cy,
      vx: (cx / len) * speed,
      vy: (cy / len) * speed + 1.5,
      vz: -(6 + r() * 16),
      axis: new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize(),
      spin: (r() - 0.5) * 16,
    };
  });
}

function StudioWindow({ p }) {
  const root = useRef();
  const plane = useRef();
  const mullions = useRef();
  const shards = useRef();
  const fired = useRef(false);
  const data = useMemo(() => buildShards(7), []);

  const glassMat = useMemo(() => new THREE.MeshPhysicalMaterial({
    color: '#bde6ff',
    emissive: '#3b82f6',
    emissiveIntensity: 0.28,
    transparent: true,
    opacity: 0.34,
    roughness: 0.05,
    metalness: 0.12,
    clearcoat: 1,
    side: THREE.DoubleSide,
    depthWrite: false,
  }), []);

  const frameMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#222630',
    roughness: 0.35,
    metalness: 0.85,
  }), []);

  const wallMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#111318',
    roughness: 0.85,
    metalness: 0.15,
  }), []);

  useFrame(() => {
    const pv = p.current;
    const vis = smooth(clamp((pv - (DIVE_END - 0.08)) / 0.14));
    root.current.visible = vis > 0.01;

    const d = WINDOW_Z - robotZ(pv);
    const broken = d > 0;
    const t = clamp(d / SHARD_RUN);

    plane.current.visible = !broken;
    mullions.current.visible = !broken;
    shards.current.visible = broken;

    if (broken && !fired.current) {
      fired.current = true;
      audio.glass?.();
    }
    if (!broken) fired.current = false;
    if (!broken) return;

    const e = 1 - Math.pow(1 - t, 2.2);
    const fade = 1 - smooth(clamp((t - 0.68) / 0.32));
    for (let i = 0; i < data.length; i++) {
      const s = data[i], m = shards.current.children[i];
      m.position.set(s.cx + s.vx * e, s.cy + s.vy * e - 7.5 * t * t, s.vz * e);
      m.quaternion.setFromAxisAngle(s.axis, s.spin * t);
      m.scale.setScalar(Math.max(fade, 0.0001));
    }
  });

  return (
    <group ref={root} position={[0, 0.6, WINDOW_Z]}>
      {/* Surrounding studio exterior wall framing the large studio window */}
      <mesh position={[0, PH / 2 + 6, 0]} material={wallMat}><boxGeometry args={[48, 12, 0.6]} /></mesh>
      <mesh position={[0, -PH / 2 - 6, 0]} material={wallMat}><boxGeometry args={[48, 12, 0.6]} /></mesh>
      <mesh position={[-PW / 2 - 9, 0, 0]} material={wallMat}><boxGeometry args={[18, PH, 0.6]} /></mesh>
      <mesh position={[PW / 2 + 9, 0, 0]} material={wallMat}><boxGeometry args={[18, PH, 0.6]} /></mesh>

      {/* Heavy metallic window outer frame */}
      <mesh position={[0, PH / 2, 0]} material={frameMat}><boxGeometry args={[PW + 0.4, 0.28, 0.45]} /></mesh>
      <mesh position={[0, -PH / 2, 0]} material={frameMat}><boxGeometry args={[PW + 0.4, 0.34, 0.55]} /></mesh>
      <mesh position={[-PW / 2, 0, 0]} material={frameMat}><boxGeometry args={[0.28, PH + 0.4, 0.45]} /></mesh>
      <mesh position={[PW / 2, 0, 0]} material={frameMat}><boxGeometry args={[0.28, PH + 0.4, 0.45]} /></mesh>

      {/* Window crossbars that snap away on impact */}
      <group ref={mullions}>
        <mesh position={[0, 0, 0]} material={frameMat}><boxGeometry args={[0.1, PH, 0.14]} /></mesh>
        <mesh position={[0, 0.4, 0]} material={frameMat}><boxGeometry args={[PW, 0.1, 0.14]} /></mesh>
      </group>

      {/* Intact glass pane */}
      <mesh ref={plane} material={glassMat}><planeGeometry args={[PW, PH]} /></mesh>

      {/* Shattered glass shards bursting into the studio */}
      <group ref={shards} visible={false}>
        {data.map((s, i) => (
          <mesh key={i} geometry={s.geo} material={glassMat} position={[s.cx, s.cy, 0]} />
        ))}
      </group>
    </group>
  );
}

/* ---------------------------------------------------------------- robot rig (drives Robot.js from scroll) */
function JourneyRobot({ p }) {
  const mover = useRef();
  const state = useRef({ fly: 1, dive: 0, wave: 0, burn: 1 });

  useFrame(() => {
    const pv = p.current;
    mover.current.position.set(0, robotY(pv), robotZ(pv));

    state.current.fly = 1 - smooth(clamp((pv - TRAVEL_END) / 0.11));
    state.current.dive = divePitch(pv);
    state.current.wave = smooth(clamp((pv - 0.89) / 0.05));
    state.current.burn = pv < TRAVEL_END ? 1 : 0.25;
  });

  return (
    <group ref={mover}>
      <RobotModel state={state} onGreet={() => audio.chime?.()} />
    </group>
  );
}

/* ---------------------------------------------------------------- camera rig: wide Earth view -> window crash -> front greeting */
function CameraRig({ p }) {
  const pos = useMemo(() => new THREE.Vector3(), []);
  const look = useMemo(() => new THREE.Vector3(), []);
  const { camera, size } = useThree();

  useEffect(() => {
    const aspect = size.width / Math.max(1, size.height);
    const nextFov = getResponsiveFov(48, aspect, 76);
    if (Math.abs(camera.fov - nextFov) > 0.1) {
      camera.fov = nextFov;
      camera.updateProjectionMatrix();
    }
  }, [camera, size.width, size.height]);

  useFrame(({ camera: cam, size: sz }) => {
    const pv = p.current;
    const rz = robotZ(pv);
    const ry = robotY(pv);
    const isPortrait = sz.width < sz.height;

    const approachBlend = smooth(clamp((pv - (DIVE_END - 0.1)) / 0.2));
    const frontBlend = smooth(clamp((pv - TRAVEL_END) / 0.13));

    const orbitX = lerp(4.8, 3.2, approachBlend);
    const orbitY = ry + lerp(2.8, 1.3, approachBlend);
    const orbitZ = rz + lerp(9.8, 6.8, approachBlend);

    const frontX = isPortrait ? 0.55 : 1.45;
    const frontY = ry + (isPortrait ? 0.85 : 0.95);
    const frontZ = rz + (isPortrait ? 6.6 : 5.1);

    pos.set(
      lerp(orbitX, frontX, frontBlend),
      lerp(orbitY, frontY, frontBlend),
      lerp(orbitZ, frontZ, frontBlend)
    );

    const impactT = clamp((WINDOW_Z - rz) / SHARD_RUN);
    if (impactT > 0 && impactT < 0.3) {
      const shake = Math.sin(impactT * 95) * (0.3 - impactT) * 1.1;
      pos.x += shake * 0.55;
      pos.y += shake * 0.4;
    }

    cam.position.copy(pos);

    const diveLookY = lerp(ry - 3.6, ry + 0.3, approachBlend);
    const diveLookZ = rz - 18 * (1 - approachBlend) - 4 * approachBlend;

    const frontLookY = ry + 0.85;
    const frontLookZ = rz;

    look.set(
      lerp(0, isPortrait ? 0.2 : 1.15, frontBlend),
      lerp(diveLookY, frontLookY, frontBlend),
      lerp(diveLookZ, frontLookZ, frontBlend)
    );
    cam.lookAt(look);
  });

  return null;
}

/* ---------------------------------------------------------------- studio HDR environment */
function Backdrop() {
  const { scene } = useThree();
  useEffect(() => {
    let alive = true;
    loadPanorama().then((tex) => {
      if (!alive || !tex) return;
      scene.environment = tex;
      scene.environmentIntensity = 0.95;
      scene.environmentRotation.y = 1.2;
    });
    return () => { alive = false; scene.environment = null; };
  }, [scene]);
  return null;
}

export default function RobotScene({ progress, active }) {
  return (
    <Canvas
      dpr={0.8}
      frameloop={active ? 'always' : 'never'}
      camera={{ fov: 48, near: 0.1, far: 450, position: [4.8, 17.8, 21.8] }}
      gl={{ alpha: true, antialias: false, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05, powerPreference: 'high-performance' }}
      style={{ position: 'absolute', inset: 0 }}
    >
      <ambientLight intensity={0.45} />
      <directionalLight position={[18, 24, 14]} intensity={2.6} color="#fff7ea" />
      <directionalLight position={[0, -14, -10]} intensity={1.2} color="#58b4ff" />
      <Backdrop />
      <StudioWindow p={progress} />
      <JourneyRobot p={progress} />
      <CameraRig p={progress} />
    </Canvas>
  );
}
