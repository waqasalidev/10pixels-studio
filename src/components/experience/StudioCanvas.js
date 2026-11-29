'use client';

import { Suspense, useState, useEffect, useRef, Component } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, useProgress } from '@react-three/drei';
import * as THREE from 'three';
import StudioScene from '@/components/studio/StudioScene';
import { getResponsiveFov } from '@/lib/responsiveFov';

/**
 * React Error Boundary for 3D Viewport
 * Prevents WebGL or shader errors from crashing the page.
 */
class CanvasErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, errorInfo) {
    console.error('[StudioCanvas] WebGL Error Caught:', error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#0a0908',
          color: '#d4a373',
          padding: '24px',
          textAlign: 'center',
          fontFamily: 'sans-serif'
        }}>
          <div>
            <h3>3D Viewport Recovery</h3>
            <p style={{ color: '#888', fontSize: '13px' }}>{this.state.error?.message || 'Reloading WebGL scene...'}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: null })}
              style={{
                marginTop: '12px',
                padding: '8px 16px',
                background: '#d4a373',
                color: '#050505',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontWeight: 600
              }}
            >
              Retry
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

/**
 * Editorial Studio Loading Screen (Pure HTML/DOM Overlay)
 * Rendered outside the Three.js Canvas to eliminate React 19 root unmount race conditions.
 */
function StudioLoaderOverlay() {
  const { active, progress } = useProgress();
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (!active && progress === 100) {
      const timer = setTimeout(() => setVisible(false), 250);
      return () => clearTimeout(timer);
    } else {
      setVisible(true);
    }
  }, [active, progress]);

  if (!visible) return null;

  return (
    <div style={{
      position: 'absolute',
      inset: 0,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'rgba(8, 7, 6, 0.96)',
      zIndex: 40,
      pointerEvents: 'none',
      transition: 'opacity 0.6s ease-out',
      opacity: active ? 1 : 0
    }}>
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        width: 'min(340px, calc(100vw - 32px))',
        padding: '22px',
        background: 'rgba(16, 14, 12, 0.85)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: '8px',
        color: '#f5f5f5',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        textAlign: 'center',
        boxShadow: '0 25px 50px rgba(0, 0, 0, 0.8)'
      }}>
        <div style={{
          fontSize: '11px',
          letterSpacing: '0.25em',
          textTransform: 'uppercase',
          color: '#d4a373',
          marginBottom: '8px',
          fontWeight: 600
        }}>
          10PIXELS · Creative 3D Studio
        </div>
        <div style={{
          fontSize: '15px',
          letterSpacing: '-0.01em',
          fontWeight: 500,
          color: '#ffffff',
          marginBottom: '16px'
        }}>
          Christmas Studio 06 Composition
        </div>
        <div style={{
          width: '100%',
          height: '2px',
          background: 'rgba(255, 255, 255, 0.1)',
          borderRadius: '2px',
          overflow: 'hidden',
          marginBottom: '10px'
        }}>
          <div style={{
            width: `${Math.round(progress)}%`,
            height: '100%',
            background: 'linear-gradient(90deg, #d4a373, #faedcd)',
            transition: 'width 0.2s ease-out'
          }} />
        </div>
        <div style={{
          fontSize: '11px',
          color: 'rgba(255, 255, 255, 0.45)',
          fontVariantNumeric: 'tabular-nums'
        }}>
          Initializing 4K HDR Environment · {Math.round(progress)}%
        </div>
      </div>
    </div>
  );
}

/**
 * Smoothly orbits the studio camera horizontally as the user scrolls through the section.
 */
function ScrollCameraRig({ progress, controlsRef }) {
  const prev = useRef(-1);
  const { camera, size, invalidate } = useThree();

  useEffect(() => {
    const aspect = size.width / Math.max(1, size.height);
    const nextFov = getResponsiveFov(44, aspect, 72);
    if (Math.abs(camera.fov - nextFov) > 0.1) {
      camera.fov = nextFov;
      camera.updateProjectionMatrix();
      invalidate();
    }
  }, [camera, size.width, size.height, invalidate]);

  useEffect(() => {
    if (!progress) return;
    const onScroll = () => invalidate();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [progress, invalidate]);

  useFrame(({ camera }) => {
    if (!progress) return;
    const p = progress.current;
    if (Math.abs(p - prev.current) < 0.0005) return;
    prev.current = p;

    const angle = (p - 0.5) * 1.1; // -0.55 rad to +0.55 rad across the room
    const radius = 4.55;
    camera.position.x = Math.sin(angle) * radius;
    camera.position.z = -1.4 + Math.cos(angle) * radius;
    camera.position.y = 1.52;
    if (controlsRef.current) {
      controlsRef.current.update();
    } else {
      camera.lookAt(0, 1.35, -1.4);
    }
    invalidate();
  });

  return null;
}

/**
 * Master StudioCanvas
 * Sets up ACESFilmic tonemapping, cinematic camera framing, and scroll + drag OrbitControls.
 */
export default function StudioCanvas({ active = true, progress = null }) {
  const [mounted, setMounted] = useState(false);
  const controlsRef = useRef(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div style={{
        width: '100%',
        height: '100%',
        backgroundColor: '#080706',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#888'
      }}>
        Loading Studio Experience...
      </div>
    );
  }

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', background: '#080706' }}>
      {/* Pure HTML DOM loading overlay — prevents React 19 unmount race conditions */}
      <StudioLoaderOverlay />

      <CanvasErrorBoundary>
        <Canvas
          dpr={0.85}
          frameloop={active ? 'demand' : 'never'}
          gl={{
            antialias: false,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.05,
            powerPreference: 'high-performance'
          }}
          camera={{
            position: [0.0, 1.5, 4.35],
            fov: 44,
            near: 0.1,
            far: 80
          }}
        >
          <color attach="background" args={['#101010']} />
          <fog attach="fog" args={['#101010', 11, 26]} />
          {/* Native R3F Suspense with null fallback keeps DOM and WebGL strictly separated */}
          <Suspense fallback={null}>
            <StudioScene />
            <ScrollCameraRig progress={progress} controlsRef={controlsRef} />
            <OrbitControls
              ref={controlsRef}
              enableZoom={false}
              enablePan={false}
              enableDamping
              dampingFactor={0.05}
              target={[0.0, 1.35, -1.4]}
              maxPolarAngle={Math.PI / 2 - 0.04}
              minAzimuthAngle={-0.65}
              maxAzimuthAngle={0.65}
              minDistance={2.2}
              minPolarAngle={1.05}
              maxDistance={12.0}
            />
          </Suspense>
        </Canvas>
      </CanvasErrorBoundary>
    </div>
  );
}
