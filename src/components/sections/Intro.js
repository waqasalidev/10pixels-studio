'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { INTRO } from '@/lib/content';

gsap.registerPlugin(ScrollTrigger);

export default function Intro({ statement = INTRO.statement }) {
  const root = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // statement: words light up as you scroll through it
      gsap.fromTo('.intro__word', { opacity: 0.16 }, {
        opacity: 1, stagger: 0.1, ease: 'none',
        scrollTrigger: { trigger: '.intro__statement', start: 'top 80%', end: 'bottom 45%', scrub: true },
      });
      // stats: count up once
      gsap.utils.toArray('.stat__num').forEach((el) => {
        const to = Number(el.dataset.to);
        const o = { v: 0 };
        gsap.to(o, {
          v: to, duration: 1.8, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
          onUpdate: () => { el.firstChild.nodeValue = Math.round(o.v); },
        });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} className="intro">
      <span className="label">About</span>
      <p className="intro__statement">
        {statement.split(' ').map((w, i) => (
          <span key={i} className="intro__word">{w} </span>
        ))}
      </p>
      <dl className="stats">
        {INTRO.stats.map((s) => (
          <div key={s.label} className="stat">
            <dt className="stat__big">
              <span className="stat__num" data-to={s.value}>0</span>
              {s.suffix}
            </dt>
            <dd className="label">{s.label}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
