'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

const RIGS = [
  { id: 'octabox', label: '150cm Octabox', keyColor: 0xffd7a3, rimColor: 0x6ea8ff, keyInt: 4.4, rimInt: 2.2, ratio: '3:1' },
  { id: 'beauty', label: 'Hard Beauty Dish', keyColor: 0xfff3de, rimColor: 0xd9b27c, keyInt: 6.2, rimInt: 3.1, ratio: '6:1' },
  { id: 'gel', label: 'Split Amber / Cobalt', keyColor: 0xff7b29, rimColor: 0x2f7dff, keyInt: 5.5, rimInt: 4.5, ratio: '5:1' },
  { id: 'noir', label: 'Noir Rim Edge', keyColor: 0xd9b27c, rimColor: 0xf3efe8, keyInt: 1.8, rimInt: 5.8, ratio: '12:1' },
];

const FSTOPS = [
  { label: 'f/1.4', open: 1, fov: 36 },
  { label: 'f/2.8', open: 0.72, fov: 40 },
  { label: 'f/8.0', open: 0.44, fov: 44 },
  { label: 'f/16', open: 0.24, fov: 48 },
];

export default function LightSculptor3D() {
  const canvasRef = useRef(null);
  const [rig, setRig] = useState(RIGS[0]);
  const [fstop, setFstop] = useState(FSTOPS[0]);
  const [readout, setReadout] = useState({ az: 42, el: 28, ev: '10.4' });
  const stateRef = useRef({ rig: RIGS[0], fstop: FSTOPS[0], tx: 0.45, ty: 0.35 });

  useEffect(() => {
    stateRef.current.rig = rig;
  }, [rig]);

  useEffect(() => {
    stateRef.current.fstop = fstop;
  }, [fstop]);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 16 / 9, 0.1, 60);
    camera.position.set(0, 1.35, 5.2);

    // Subtle procedural chrome studio environment cubemap via PMREM
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x090908);
    const softbox1 = new THREE.Mesh(
      new THREE.PlaneGeometry(6, 4),
      new THREE.MeshBasicMaterial({ color: 0xffe4bc, side: THREE.DoubleSide })
    );
    softbox1.position.set(4, 4, 4);
    softbox1.lookAt(0, 0, 0);
    envScene.add(softbox1);

    const softbox2 = new THREE.Mesh(
      new THREE.PlaneGeometry(5, 8),
      new THREE.MeshBasicMaterial({ color: 0x3b6599, side: THREE.DoubleSide })
    );
    softbox2.position.set(-5, 2, -3);
    softbox2.lookAt(0, 0, 0);
    envScene.add(softbox2);

    const stripTop = new THREE.Mesh(
      new THREE.PlaneGeometry(10, 1.5),
      new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })
    );
    stripTop.position.set(0, 6, 0);
    stripTop.lookAt(0, 0, 0);
    envScene.add(stripTop);

    const envRT = pmrem.fromScene(envScene, 0.04);
    scene.environment = envRT.texture;
    pmrem.dispose();

    // Central Sculptural Subject (Liquid Chrome TorusKnot + Brushed Gold Aperture Rings + Obsidian Plinth)
    const subject = new THREE.Group();
    scene.add(subject);

    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xeae6df,
      metalness: 0.98,
      roughness: 0.08,
      envMapIntensity: 1.5,
    });
    const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.76, 0.24, 180, 36), chromeMat);
    knot.position.y = 0.25;
    subject.add(knot);

    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xd9b27c,
      metalness: 0.92,
      roughness: 0.2,
      envMapIntensity: 1.4,
    });
    const orbitRing = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.024, 24, 120), goldMat);
    orbitRing.rotation.x = Math.PI * 0.36;
    orbitRing.position.y = 0.25;
    subject.add(orbitRing);

    const plinthMat = new THREE.MeshStandardMaterial({
      color: 0x111113,
      metalness: 0.3,
      roughness: 0.35,
    });
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.38, 0.28, 64), plinthMat);
    plinth.position.y = -0.95;
    scene.add(plinth);

    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(7, 64),
      new THREE.MeshStandardMaterial({ color: 0x090908, metalness: 0.45, roughness: 0.55 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.09;
    scene.add(floor);

    // Movable Visible Studio Softbox Key Light + Rim Light
    const ambient = new THREE.AmbientLight(0x2a2622, 0.55);
    scene.add(ambient);

    const keyLight = new THREE.PointLight(0xffd7a3, 4.4, 20, 1.4);
    scene.add(keyLight);

    const keyVisual = new THREE.Mesh(
      new THREE.PlaneGeometry(0.65, 0.46),
      new THREE.MeshBasicMaterial({ color: 0xffe4be, side: THREE.DoubleSide })
    );
    scene.add(keyVisual);

    const rimLight = new THREE.PointLight(0x6ea8ff, 2.2, 20, 1.4);
    rimLight.position.set(-2.6, 1.8, -2.4);
    scene.add(rimLight);

    let sx = 0.45;
    let sy = 0.35;
    let raf = 0;

    const resize = () => {
      const w = cv.clientWidth || 800;
      const h = cv.clientHeight || 460;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener('resize', resize);

    const tick = (t) => {
      const time = t * 0.001;
      const { rig: r, fstop: fs, tx, ty } = stateRef.current;

      sx += (tx - sx) * 0.08;
      sy += (ty - sy) * 0.08;

      const az = sx * Math.PI * 1.1;
      const el = 0.25 + sy * 1.4;
      const radius = 3.1;
      keyLight.position.set(Math.sin(az) * radius, el, Math.cos(az) * radius);
      keyVisual.position.copy(keyLight.position);
      keyVisual.lookAt(0, 0.2, 0);

      keyLight.color.setHex(r.keyColor);
      keyLight.intensity += (r.keyInt * fs.open * 1.15 - keyLight.intensity) * 0.1;
      keyVisual.material.color.setHex(r.keyColor);

      rimLight.color.setHex(r.rimColor);
      rimLight.intensity += (r.rimInt - rimLight.intensity) * 0.1;

      camera.fov += (fs.fov - camera.fov) * 0.08;
      camera.updateProjectionMatrix();

      knot.rotation.y = time * 0.32 + sx * 0.4;
      knot.rotation.x = Math.sin(time * 0.4) * 0.16;
      orbitRing.rotation.z = time * 0.45;

      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      envRT.dispose();
      renderer.dispose();
    };
  }, []);

  const handleMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
    const ny = 1 - ((e.clientY - r.top) / r.height) * 2;
    stateRef.current.tx = Math.max(-1, Math.min(1, nx));
    stateRef.current.ty = Math.max(-0.3, Math.min(1, ny));
    setReadout({
      az: Math.round(nx * 165),
      el: Math.round(ny * 55 + 18),
      ev: (9.2 + rig.keyInt * 0.25 * fstop.open).toFixed(1),
    });
  };

  return (
    <section className="sp-sculptor">
      <div className="sp-sculptor__head">
        <h2 data-split="">Sculpt chrome with light.</h2>
        <div className="sp-sculptor__readout">
          <span>{readout.az}° / EV {readout.ev}</span>
        </div>
      </div>

      <div className="sp-sculptor__stage" onPointerMove={handleMove}>
        <canvas ref={canvasRef} className="sp-sculptor__canvas" />

        <svg className="sp-iris" viewBox="0 0 100 100" aria-hidden="true">
          <circle cx="50" cy="50" r="46" fill="none" stroke="rgba(217,178,124,0.35)" strokeWidth="0.6" strokeDasharray="3 3" />
          <circle
            cx="50"
            cy="50"
            r={18 + fstop.open * 22}
            fill="none"
            stroke="var(--ac, #d9b27c)"
            strokeWidth="0.8"
            style={{ transition: 'r 0.45s cubic-bezier(0.16, 1, 0.3, 1)' }}
          />
        </svg>
      </div>

      <div className="sp-sculptor__controls">
        <div className="sp-filters" role="group" aria-label="Lighting modifiers">
          {RIGS.map((r) => (
            <button
              key={r.id}
              type="button"
              className={`sp-filter${rig.id === r.id ? ' is-on' : ''}`}
              onClick={() => setRig(r)}
            >
              <span>{r.label}</span>
            </button>
          ))}
        </div>

        <div className="sp-view-toggle" role="group" aria-label="Aperture stop">
          {FSTOPS.map((f) => (
            <button
              key={f.label}
              type="button"
              className={`sp-view-btn${fstop.label === f.label ? ' is-on' : ''}`}
              onClick={() => setFstop(f)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
