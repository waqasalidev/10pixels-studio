'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import gsap from 'gsap';
import { SITE } from '@/lib/content';

const BRAND_LETTERS = ['1', '0', ' ', 'P', 'I', 'X', 'E', 'L', 'S'];

/**
 * First-visit loader. On the home page it waits for the 4K EXR panorama
 * (the hero), then warms the film frames in the background.
 */
export default function Loader() {
  const root = useRef(null);
  const path = usePathname();
  const [gone, setGone] = useState(false);

  useEffect(() => {
    let finished = false;

    const finish = () => {
      if (finished) return;
      finished = true;
      gsap.to(root.current, {
        xPercent: 100, duration: 0.45, ease: 'power4.inOut', delay: 0.05,
        onStart: () => {
          delete document.documentElement.dataset.loading;
          window.__lenis?.start();
        },
        onComplete: () => setGone(true),
      });
    };

    if (path === '/') {
      // Wait for Hero panorama (up to 4s max) so Hero + Robot don't pop in late,
      // then warm Showreel & 3D Studio models in the background.
      import('@/lib/hdr').then(({ loadPanorama }) => {
        loadPanorama().then(() => {
          finish();
          import('@/lib/frames').then((m) => m.loadFrames());
          import('@/lib/model-loader').then((m) => m.prefetchStudioModels());
        });
      });
      const maxWait = setTimeout(() => {
        finish();
        import('@/lib/frames').then((m) => m.loadFrames());
        import('@/lib/model-loader').then((m) => m.prefetchStudioModels());
      }, 4000);
      return () => clearTimeout(maxWait);
    } else {
      const t = setTimeout(finish, 250);
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (gone) return null;
  return (
    <div ref={root} className="loader" aria-live="polite">
      <img src="/10pixels logo.png" alt={SITE.name} className="loader__logo" />
      <div className="loader__brand" aria-label="10 Pixels">
        <div className="loader__pixels" aria-hidden="true">
          {Array.from({ length: 10 }, (_, i) => (
            <span key={i} className="loader__pixel" style={{ '--i': i }} />
          ))}
        </div>
        <div className="loader__word" aria-hidden="true">
          {BRAND_LETTERS.map((ch, i) => (
            <span
              key={i}
              className={`loader__char${ch === ' ' ? ' is-space' : ''}`}
              style={{ '--i': i }}
            >
              {ch === ' ' ? '\u00A0' : ch}
            </span>
          ))}
        </div>
      </div>
      <span className="label">{path === '/' ? 'Loading the studio' : 'Loading'}</span>
    </div>
  );
}
