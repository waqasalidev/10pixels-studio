'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { PROJECTS } from '@/lib/content';

/** Featured work as a typographic list. A preview image follows the cursor over each row. */
export default function FeaturedList() {
  const prev = useRef(null);
  const [hover, setHover] = useState(-1);
  const hoverRef = useRef(-1);
  hoverRef.current = hover;

  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return;
    const x = gsap.quickTo(prev.current, 'x', { duration: 0.6, ease: 'power3' });
    const y = gsap.quickTo(prev.current, 'y', { duration: 0.6, ease: 'power3' });
    const move = (e) => {
      if (hoverRef.current === -1) return;
      x(e.clientX);
      y(e.clientY);
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, []);

  return (
    <section id="work" className="flist">
      <div className="flist__head">
        <div>
          <span className="label">Featured work</span>
          <h2 className="h2">A few frames<br />we are <span className="t-slant">proud</span> of.</h2>
        </div>
        <Link className="pill pill--ghost" href="/projects">See all projects <span className="arrow-diag" aria-hidden="true">↗</span></Link>
      </div>

      <ul onMouseLeave={() => setHover(-1)}>
        {PROJECTS.map((p, i) => (
          <li key={p.slug}>
            <Link
              href={`/projects/${p.slug}`}
              className={`frow${hover === i ? ' is-on' : ''}${hover > -1 && hover !== i ? ' is-dim' : ''}`}
              onMouseEnter={() => setHover(i)}
              data-cursor="View"
            >
              <span className="label">{String(i + 1).padStart(2, '0')}</span>
              <span className="frow__title">{p.title}</span>
              <span className="label frow__tags">{p.tags.join(' • ')}</span>
              <span className="label">{p.year}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div ref={prev} className={`fprev${hover > -1 ? ' is-show' : ''}`} aria-hidden="true">
        {PROJECTS.map((p, i) => (
          <img key={p.slug} src={p.image} alt="" className={`${hover === i ? 'is-on' : ''}${p.contain ? ' is-poster' : ''}`} />
        ))}
      </div>
    </section>
  );
}
