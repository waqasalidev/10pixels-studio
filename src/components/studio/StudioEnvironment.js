'use client';

import { useEffect, useState } from 'react';
import { useThree } from '@react-three/fiber';
import { Environment } from '@react-three/drei';
import { loadPanorama } from '@/lib/hdr';

/**
 * Reuses the already-cached 4K EXR panorama from hdr.js instead of
 * downloading and parsing the 16.4MB EXR a second time.
 */
export default function StudioEnvironment() {
  const [tex, setTex] = useState(null);
  const { invalidate } = useThree();

  useEffect(() => {
    let alive = true;
    loadPanorama().then((t) => {
      if (alive && t) {
        setTex(t);
        invalidate();
      }
    });
    return () => { alive = false; };
  }, [invalidate]);

  if (!tex) return null;

  return (
    <Environment
      map={tex}
      background={false}
      environmentIntensity={1.1}
      environmentRotation={[0, -Math.PI * 0.15, 0]}
    />
  );
}
