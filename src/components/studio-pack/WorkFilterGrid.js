'use client';

import { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { STUDIO_PACK_PROJECTS, studioPackGrad } from '@/lib/studioPackProjects';

const FILTERS = ['All', 'Portrait', 'Fashion', 'Product', 'Still Life', 'Campaign', 'Film'];

export default function WorkFilterGrid({ projects = STUDIO_PACK_PROJECTS }) {
  const [active, setActive] = useState('All');
  const [view, setView] = useState('grid');
  const [hoverIdx, setHoverIdx] = useState(null);
  const floatRef = useRef(null);

  const filtered = useMemo(() => {
    if (active === 'All') return projects;
    return projects.filter(([, , , tag]) =>
      tag.toLowerCase().includes(active.toLowerCase())
    );
  }, [active, projects]);

  const moveFloat = (e) => {
    const el = floatRef.current;
    if (!el) return;
    el.style.transform = `translate3d(${e.clientX + 24}px, ${e.clientY - 120}px, 0) rotate(${((e.movementX || 0) * 0.25).toFixed(1)}deg)`;
  };

  return (
    <section>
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
            className={`sp-view-btn${view === 'grid' ? ' is-on' : ''}`}
            onClick={() => setView('grid')}
          >
            Grid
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

      {view === 'grid' ? (
        <div className="grid grid--focus">
          {filtered.map(([slug, title, , tag, img], i) => (
            <Link
              key={slug}
              className={`card rv in${i % 5 === 0 ? ' card--wide' : ''}`}
              href={`/work/${slug}`}
              data-cursor="Open"
            >
              <div className="thumb clip in">
                <b style={{ '--g': studioPackGrad(i) }}>
                  <img src={img} alt={title} />
                </b>
                <span className="vf-corners" aria-hidden="true" />
                <span className="card__tag">{tag}</span>
              </div>
              <h3>{title}</h3>
            </Link>
          ))}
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
