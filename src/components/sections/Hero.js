'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import gsap from 'gsap';
import { SITE } from '@/lib/content';
import { audio } from '@/lib/audio';

gsap.registerPlugin(ScrollTrigger);

const HeroPanorama = dynamic(() => import('@/components/experience/HeroPanorama'), { ssr: false });

/**
 * Front page. The studio EXR is the environment; scrolling turns it through a full 360°.
 */
export default function Hero() {
  const section = useRef(null);
  const title = useRef(null);
  const end = useRef(null);
  const progress = useRef(0);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const clamp = (v) => Math.min(1, Math.max(0, v));
    const st = ScrollTrigger.create({
      trigger: section.current,
      start: 'top bottom',
      end: 'bottom top',
      onToggle: (self) => setActive(self.isActive),
      onUpdate: ({ progress: p }) => {
        progress.current = p;
        const out = clamp(p / 0.12);
        if (title.current) {
          title.current.style.opacity = 1 - out;
          title.current.style.transform = `translate3d(0, ${-out * 14}vh, 0)`;
        }
        if (end.current) end.current.style.opacity = clamp((p - 0.86) / 0.1);
        audio.intensity(p);
      },
    });
    return () => st.kill();
  }, []);

  return (
    <section ref={section} id="top" className="hero">
      <div className="hero__pin">
        <HeroPanorama progress={progress} active={active} />
        <div className="hero__shade" />
        <div ref={title} className="hero__copy">
          <h1 className="hero__title">
            {SITE.headline.map((line, i) => (
              <span key={i} className="mask">
                <span className="w" style={{ '--d': `${i * 0.12}s` }}>{line}</span>
              </span>
            ))}
          </h1>
          <p className="hero__sub">{SITE.subline}</p>
        </div>
        <p ref={end} className="hero__end">{SITE.endCaption} <span className="arrow-down">↓</span></p>
      </div>
    </section>
  );
}
