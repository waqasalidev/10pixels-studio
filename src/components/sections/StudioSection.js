'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefetchStudioModels } from '@/lib/model-loader';

gsap.registerPlugin(ScrollTrigger);

// WebGL only mounts on the client, and only once the section is about to be seen.
const StudioCanvas = dynamic(() => import('@/components/experience/StudioCanvas'), {
  ssr: false,
  loading: () => <div className="studio__wait label">Preparing the studio</div>,
});

export default function StudioSection() {
  const ref = useRef(null);
  const progress = useRef(0.5);
  const [armed, setArmed] = useState(false);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    // Prefetch 3D studio models during browser idle time so #studio is ready before scroll arrives
    const idleId = typeof window.requestIdleCallback === 'function'
      ? window.requestIdleCallback(() => prefetchStudioModels(), { timeout: 2500 })
      : setTimeout(() => prefetchStudioModels(), 1500);

    const preloadIo = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          prefetchStudioModels();
          setArmed(true);
          preloadIo.disconnect();
        }
      },
      { rootMargin: '1800px 0px' }
    );
    preloadIo.observe(ref.current);

    const io = new IntersectionObserver(
      ([e]) => {
        setInView(e.isIntersecting);
        if (e.isIntersecting) setArmed(true);
      },
      { rootMargin: '200px 0px' }
    );
    io.observe(ref.current);

    const st = ScrollTrigger.create({
      trigger: ref.current,
      start: 'top bottom',
      end: 'bottom top',
      onUpdate: (self) => {
        progress.current = self.progress;
      },
    });

    return () => {
      if (typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(idleId);
      else clearTimeout(idleId);
      preloadIo.disconnect();
      io.disconnect();
      st.kill();
    };
  }, []);

  return (
    <section ref={ref} id="studio" className="studio">
      <div className="studio__head">
        <h2 className="h2">Step inside<br />the studio</h2>
        <p className="label">Scroll or drag to look around</p>
      </div>
      <div className="studio__stage" data-cursor="Drag">
        {armed && <StudioCanvas active={inView} progress={progress} />}
        <div className="studio__hud" aria-hidden="true">
          <div className="studio__hud-tl label">A photography studio<br />shaped by light.</div>
          <div className="studio__hud-tr label">Built for impact first.<br />Then made beautiful.</div>
          <div className="studio__hud-bl label">4K HDR · 360°<br />Interactive stage</div>
          <div className="studio__hud-br label">Worldwide<br />Portraits · Products · Campaigns</div>
        </div>
      </div>
    </section>
  );
}
