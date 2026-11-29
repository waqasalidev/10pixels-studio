'use client';

import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PROCESS } from '@/lib/content';

gsap.registerPlugin(ScrollTrigger);

/** Pinned section: vertical scroll drives the steps sideways. Falls back to a swipe row on small screens. */
export default function ProcessScroll() {
  const section = useRef(null);
  const track = useRef(null);
  const bar = useRef(null);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add('(min-width: 900px)', () => {
      const t = track.current;
      const dist = () => Math.max(0, t.scrollWidth - window.innerWidth);
      const tween = gsap.to(t, {
        x: () => -dist(), ease: 'none',
        scrollTrigger: {
          trigger: section.current, start: 'top top', end: () => `+=${dist()}`,
          pin: true, scrub: true, invalidateOnRefresh: true,
          onUpdate: (self) => { if (bar.current) bar.current.style.transform = `scaleX(${self.progress})`; },
        },
      });
      return () => { tween.scrollTrigger?.kill(); tween.kill(); gsap.set(t, { clearProps: 'transform' }); };
    });
    return () => mm.revert();
  }, []);

  return (
    <div className="pscroll-wrap">
      <section ref={section} className="pscroll">
        <div className="pscroll__bar"><i ref={bar} /></div>
        <div ref={track} className="pscroll__track">
          <div className="pscroll__intro">
            <span className="label">How a session runs</span>
            <h2 className="h2">From idea<br />to <span className="t-slant">final frame</span>.</h2>
            <span className="t-hand">keep scrolling →</span>
          </div>
          {PROCESS.map((p) => (
            <article key={p.n} className="pstep">
              <span className="pstep__n" aria-hidden="true">{p.n}</span>
              <div className="pstep__body">
                <h3>{p.title}</h3>
                <p className="pstep__lead">{p.text}</p>
                <p className="pstep__detail">{p.detail}</p>
              </div>
            </article>
          ))}
          <div className="pscroll__end" aria-hidden="true" />
        </div>
      </section>
    </div>
  );
}
