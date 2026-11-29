'use client';

import { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import StudioEnvironment from './StudioEnvironment';
import StudioLighting from './StudioLighting';
import StudioModel from './StudioModel';
import ProductStagingArea from './ProductStagingArea';

/** Generates a crisp glowing lightbox texture for the 3 wall portal panels. */
function makePanelTexture({ title, topColor, midColor, botColor, badge }) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 860;
  const g = c.getContext('2d');

  const grad = g.createLinearGradient(0, 0, 0, c.height);
  grad.addColorStop(0, topColor);
  grad.addColorStop(0.55, midColor);
  grad.addColorStop(1, botColor);
  g.fillStyle = grad;
  g.fillRect(0, 0, c.width, c.height);

  // Subtle radial glow in center
  const rad = g.createRadialGradient(256, 440, 20, 256, 440, 260);
  rad.addColorStop(0, 'rgba(255,255,255,0.18)');
  rad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = rad;
  g.fillRect(0, 0, c.width, c.height);

  // Title top-left
  g.fillStyle = '#f5f2ec';
  g.font = '500 48px "Inter Tight", sans-serif';
  g.fillText(title, 36, 76);

  // Center emblem
  g.save();
  g.translate(256, 445);
  if (badge === 'gold') {
    g.fillStyle = '#f6c453';
    g.fillRect(-52, -74, 104, 148);
    g.fillStyle = '#18140d';
    g.font = '700 42px "Inter Tight", sans-serif';
    g.textAlign = 'center';
    g.fillText('10P', 0, 14);
  } else if (badge === 'red') {
    g.strokeStyle = 'rgba(18, 8, 6, 0.72)';
    g.lineWidth = 4;
    g.beginPath();
    g.arc(0, 0, 74, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = '#120806';
    g.font = '700 52px "Inter Tight", sans-serif';
    g.textAlign = 'center';
    g.fillText('10', 0, 18);
  } else {
    g.strokeStyle = 'rgba(255,255,255,0.45)';
    g.lineWidth = 3;
    g.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const r = i % 2 === 0 ? 64 : 28;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.closePath();
    g.fillStyle = 'rgba(255,255,255,0.22)';
    g.fill();
    g.stroke();
  }
  g.restore();

  // Bottom OPEN label
  g.fillStyle = 'rgba(255,255,255,0.85)';
  g.font = '500 22px "Geist Mono", monospace';
  g.fillText('OPEN', 36, c.height - 34);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function WallPanel({ position, href, title, topColor, midColor, botColor, badge }) {
  const router = useRouter();
  const texture = useMemo(
    () => makePanelTexture({ title, topColor, midColor, botColor, badge }),
    [title, topColor, midColor, botColor, badge]
  );

  return (
    <mesh
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        router.push(href);
      }}
      onPointerOver={() => { document.body.dataset.panelHover = '1'; }}
      onPointerOut={() => { delete document.body.dataset.panelHover; }}
    >
      <planeGeometry args={[1.08, 1.82]} />
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  );
}

/**
 * 10PIXELS Architectural Studio Lounge & Interactive Wall Scene
 * Matches the luminous grid ceiling, dark matte paneled wall, 3 glowing portal panels,
 * centered leather sofa suite, and flanking studio photography gear.
 */
export default function StudioScene() {
  return (
    <group name="10pixels-studio-scene">
      <StudioEnvironment />
      <StudioLighting />

      {/* 1. Architectural Room: Dark Matte Floor, Paneled Back Wall & Luminous Grid Ceiling */}
      <group name="studio-architecture">
        {/* Matte Dark Studio Floor */}
        <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[32, 32]} />
          <meshStandardMaterial color="#131312" roughness={0.82} metalness={0.08} />
        </mesh>

        {/* Dark Charcoal Paneled Back Wall */}
        <mesh position={[0, 2.0, -2.6]} receiveShadow>
          <planeGeometry args={[18, 4.2]} />
          <meshStandardMaterial color="#1b1b1a" roughness={0.9} metalness={0.05} />
        </mesh>

        {/* Architectural Wall Panel Grid Seams */}
        {[-5.4, -4.2, -3.0, -1.8, -0.6, 0.6, 1.8, 3.0, 4.2, 5.4].map((x) => (
          <mesh key={`wv-${x}`} position={[x, 2.0, -2.59]}>
            <planeGeometry args={[0.015, 4.2]} />
            <meshBasicMaterial color="#0c0c0b" />
          </mesh>
        ))}
        {[1.0, 2.0, 3.0].map((y) => (
          <mesh key={`wh-${y}`} position={[0, y, -2.59]}>
            <planeGeometry args={[18, 0.015]} />
            <meshBasicMaterial color="#0c0c0b" />
          </mesh>
        ))}

        {/* Luminous White Grid Ceiling */}
        <mesh position={[0, 3.85, 0.6]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[18, 8.5]} />
          <meshBasicMaterial color="#f2f0ec" />
        </mesh>
        {/* Ceiling Grid Seams */}
        <gridHelper args={[18, 12, '#c8c4bc', '#c8c4bc']} position={[0, 3.84, 0.6]} />

        {/* Contact Shadows grounding Sofa & Gear */}
        <ContactShadows
          position={[0, 0.003, 0]}
          opacity={0.62}
          scale={14}
          blur={1.8}
          far={4.0}
          resolution={256}
          frames={1}
          color="#050504"
        />
      </group>

      {/* 2. Three Glowing Wall Panels (Recognition / About / Services) */}
      <group name="studio-wall-panels">
        <WallPanel
          position={[-1.45, 2.02, -2.55]}
          href="/recognition"
          title="Recognition"
          topColor="#2b2112"
          midColor="#6c5222"
          botColor="#9a7732"
          badge="gold"
        />
        <WallPanel
          position={[0.0, 2.02, -2.55]}
          href="/studio"
          title="About"
          topColor="#260805"
          midColor="#c82314"
          botColor="#ff5328"
          badge="red"
        />
        <WallPanel
          position={[1.45, 2.02, -2.55]}
          href="/services"
          title="Services"
          topColor="#141414"
          midColor="#323232"
          botColor="#646464"
          badge="silver"
        />
      </group>

      {/* 3. Centerpiece: Luxury Leather Sofa Lounge Suite & Dark Rug */}
      <group name="studio-center-lounge">
        <mesh position={[0, 0.004, -0.4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[4.4, 2.8]} />
          <meshStandardMaterial color="#1c1b1a" roughness={0.96} metalness={0.03} />
        </mesh>

        <StudioModel
          modelKey="luxurySofa"
          position={[0.0, 0.0, -0.35]}
          rotation={[0, Math.PI, 0]}
          scale={[0.018, 0.018, 0.018]}
          autoCenter
          castShadow
          receiveShadow
        />

        {/* Minimalist Matte Black Floor Lamp beside Sofa */}
        <group position={[2.25, 0, -1.55]}>
          <mesh position={[0, 0.02, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.2, 0.22, 0.04, 28]} />
            <meshStandardMaterial color="#181818" roughness={0.5} metalness={0.6} />
          </mesh>
          <mesh position={[0, 0.85, 0]} castShadow>
            <cylinderGeometry args={[0.018, 0.018, 1.7, 16]} />
            <meshStandardMaterial color="#1c1c1c" roughness={0.4} metalness={0.7} />
          </mesh>
          <mesh position={[0, 1.72, 0]} castShadow>
            <cylinderGeometry args={[0.24, 0.34, 0.26, 32]} />
            <meshStandardMaterial color="#171717" roughness={0.65} metalness={0.25} />
          </mesh>
        </group>
      </group>

      {/* 4. Flanking Photography Rig & Product Set (Left & Right Studio Wings) */}
      <group name="studio-wings">
        <StudioModel
          modelKey="studioTripod"
          position={[-3.3, 0.0, -0.8]}
          rotation={[0, 0.55, 0]}
          scale={[0.95, 0.95, 0.95]}
          autoCenter
          castShadow
          receiveShadow
        />
        <StudioModel
          modelKey="cameraLens"
          position={[-3.3, 2.1, -0.8]}
          rotation={[-Math.PI / 2, 0.55, 0]}
          scale={[0.8, 0.8, 0.8]}
          autoCenter
          castShadow
          receiveShadow
        />
        <StudioModel
          modelKey="octaboxSoftbox"
          position={[-4.2, 0.0, -1.4]}
          rotation={[0, 0.9, 0]}
          scale={[0.24, 0.24, 0.24]}
          autoCenter
          castShadow
          receiveShadow
        />
        <ProductStagingArea
          position={[3.5, 0.0, -1.1]}
          rotation={[0, -0.45, 0]}
        />
      </group>
    </group>
  );
}
