'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { STUDIO_PACK_PROJECTS, studioPackGrad } from '@/lib/studioPackProjects';

gsap.registerPlugin(ScrollTrigger);

const FILTERS = ['All', 'Branding', 'Motion', 'Film', 'Photography', 'Digital', 'Content'];

const FILTER_ALIASES = {
  branding: ['brand', 'branding', 'identity', 'strategy', 'logo'],
  motion: ['motion', 'animation', 'kinetic'],
  film: ['film', 'video', 'commercial', 'cinema'],
  photography: ['photo', 'photography', 'portrait', 'fashion', 'product', 'still life', 'studio'],
  digital: ['digital', 'graphic', 'packaging', 'print', 'social'],
  content: ['content', 'reel', 'edit', 'ugc', 'short-form'],
};

export default function WorkFilterGrid({ projects = STUDIO_PACK_PROJECTS }) {
  const [active, setActive] = useState('All');
  const [view, setView] = useState('showcase');
  const [hoverIdx, setHoverIdx] = useState(null);
  const rootRef = useRef(null);
  const floatRef = useRef(null);

  const filtered = useMemo(() => {
    if (active === 'All') return projects;
    const key = active.toLowerCase();
    const terms = FILTER_ALIASES[key] || [key];
    return projects.filter(([, title = '', summary = '', tag = '']) => {
      const hay = `${tag} ${title} ${summary}`.toLowerCase();
      return terms.some((t) => hay.includes(t));
    });
  }, [active, projects]);

  useEffect(() => {
    if (view !== 'showcase' || !rootRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      const rows = gsap.utils.toArray('.trionn-row');
      rows.forEach((row, idx) => {
        const media = row.querySelector('.trionn-media');
        const img = row.querySelector('.trionn-media img');
        const info = row.querySelector('.trionn-info');
        const flip = idx % 2 === 1;

        if (media) {
          gsap.fromTo(
            media,
            { y: 56, scale: 0.88, rotate: flip ? 3.5 : -3.5, opacity: 0.35 },
            {
              y: 0,
              scale: 1,
              rotate: 0,
              opacity: 1,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: row,
                start: 'top 92%',
                end: 'top 38%',
                scrub: 1,
              },
            }
          );
        }

        if (img) {
          gsap.fromTo(
            img,
            { yPercent: -7, scale: 1.14 },
            {
              yPercent: 7,
              scale: 1.04,
              ease: 'none',
              scrollTrigger: {
                trigger: row,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1.1,
              },
            }
          );
        }

        if (info) {
          gsap.fromTo(
            info,
            { x: flip ? -42 : 42, opacity: 0 },
            {
              x: 0,
              opacity: 1,
              duration: 0.9,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: row,
                start: 'top 80%',
                once: true,
              },
            }
          );
        }
      });
    }, rootRef);

    return () => ctx.revert();
  }, [view, active]);

  const moveMediaPill = (e) => {
    const pill = e.currentTarget.querySelector('.trionn-pill');
    if (!pill) return;
    const r = e.currentTarget.getBoundingClientRect();
    pill.style.transform = `translate3d(${e.clientX - r.left}px, ${e.clientY - r.top}px, 0) translate(-50%, -50%) scale(1)`;
  };

  const resetMediaPill = (e) => {
    const pill = e.currentTarget.querySelector('.trionn-pill');
    if (!pill) return;
    pill.style.transform = 'translate(-50%, -50%) scale(0)';
  };

  const moveFloat = (e) => {
    const el = floatRef.current;
    if (!el) return;
    el.style.transform = `translate3d(${e.clientX + 24}px, ${e.clientY - 120}px, 0) rotate(${((e.movementX || 0) * 0.25).toFixed(1)}deg)`;
  };

  return (
    <section ref={rootRef}>
      <div className="sp-work-bar">
        <div className="sp-filters" role="tablist" aria-label="Filter shoots">
          {FILTERS.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={active === cat}
              className={`sp-filter${active === cat ? ' is-on' : ''}`}
              onClick={() => setActive(cat)}
            >
              <span>{cat}</span>
            </button>
          ))}
        </div>

        <div className="sp-view-toggle" role="group" aria-label="View mode">
          <button
            type="button"
            className={`sp-view-btn${view === 'showcase' ? ' is-on' : ''}`}
            onClick={() => setView('showcase')}
          >
            Showcase
          </button>
          <button
            type="button"
            className={`sp-view-btn${view === 'list' ? ' is-on' : ''}`}
            onClick={() => setView('list')}
          >
            Index
          </button>
        </div>
      </div>

      {view === 'showcase' ? (
        <div className="trionn-list">
          {filtered.map(([slug, title, desc, tag, img], i) => {
            const flip = i % 2 === 1;
            return (
              <article key={slug} className={`trionn-row${flip ? ' trionn-row--flip' : ''}`}>
                <Link
                  href={`/work/${slug}`}
                  className="trionn-media"
                  style={{ '--g': studioPackGrad(i) }}
                  onMouseMove={moveMediaPill}
                  onMouseLeave={resetMediaPill}
                  data-cursor="Open"
                >
                  <img src={img} alt={title} />
                  <span className="trionn-pill" aria-hidden="true">VIEW ↗</span>
                </Link>

                <div className="trionn-info">
                  <span className="trionn-meta">{String(i + 1).padStart(2, '0')} · {tag}</span>
                  <h2 className="trionn-title">
                    <Link href={`/work/${slug}`}>{title}</Link>
                  </h2>
                  {desc && <p className="trionn-desc">{desc}</p>}
                  <Link href={`/work/${slug}`} className="btn trionn-cta">
                    View project ↗
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="sp-index" onMouseMove={moveFloat} onMouseLeave={() => setHoverIdx(null)}>
          {filtered.map(([slug, title, , tag], i) => (
            <Link
              key={slug}
              href={`/work/${slug}`}
              className={`sp-index__row sp-index__row--compact${hoverIdx === i ? ' is-hot' : ''}`}
              onMouseEnter={() => setHoverIdx(i)}
            >
              <span className="sp-index__num">{String(i + 1).padStart(2, '0')}</span>
              <span className="sp-index__title">{title}</span>
              <span className="sp-index__tag">{tag}</span>
              <span className="sp-index__arrow">↗</span>
            </Link>
          ))}
          <div
            ref={floatRef}
            className={`sp-float-preview${hoverIdx !== null ? ' is-show' : ''}`}
            aria-hidden="true"
          >
            {hoverIdx !== null && filtered[hoverIdx] && (
              <img src={filtered[hoverIdx][4]} alt="" />
            )}
          </div>
        </div>
      )}
    </section>
  );
}
