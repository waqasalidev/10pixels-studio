'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PROJECTS } from '@/lib/content';
import { audio } from '@/lib/audio';

gsap.registerPlugin(ScrollTrigger);

const FILTERS = ['All', ...Array.from(new Set(PROJECTS.map((p) => p.tag)))];

/** Work index with category filter, grid / list view, and smooth scroll-in reveal. */
export default function ProjectsIndex() {
  const root = useRef(null);
  const [f, setF] = useState('All');
  const [view, setView] = useState('grid');
  const list = useMemo(() => PROJECTS.filter((p) => f === 'All' || p.tag === f), [f]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.card--grid, .prow', {
        y: 26,
        opacity: 0,
        duration: 0.65,
        stagger: 0.06,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, root);
    return () => ctx.revert();
  }, [f, view]);

  return (
    <section ref={root} className="pindex">
      <div className="pindex__bar">
        <div className="chips">
          {FILTERS.map((x) => {
            const count = x === 'All' ? PROJECTS.length : PROJECTS.filter((p) => p.tag === x).length;
            return (
              <button
                key={x}
                className={`chip chip--text${f === x ? ' is-on' : ''}`}
                onClick={() => { setF(x); audio.tick(760, 0.03); }}
              >
                {x} ({count})
              </button>
            );
          })}
        </div>
        <div className="seg">
          <button className={view === 'grid' ? 'is-on' : ''} onClick={() => { setView('grid'); audio.tick(880, 0.03); }}>Grid</button>
          <button className={view === 'list' ? 'is-on' : ''} onClick={() => { setView('list'); audio.tick(880, 0.03); }}>List</button>
        </div>
      </div>

      {view === 'grid' ? (
        <div className="pgrid">
          {list.map((p) => (
            <Link key={p.slug} href={`/projects/${p.slug}`} className="card card--grid" data-cursor="Open">
              <div className={`card__media${p.contain ? ' card__media--poster' : ''}`}>
                <img src={p.image} alt={p.title} style={{ objectPosition: p.pos }} />
              </div>
              <div className="card__meta">
                <span className="label">{p.tag} · {p.year}</span>
                <h3 className="card__title">{p.title}</h3>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <ul className="plist">
          {list.map((p, i) => (
            <li key={p.slug}>
              <Link href={`/projects/${p.slug}`} className="prow" data-cursor="Open">
                <span className="label">{String(i + 1).padStart(2, '0')}</span>
                <span className="prow__title">{p.title}</span>
                <span className="label">{p.tag}</span>
                <span className="label">{p.year}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
