'use client';

import { useMemo, useRef, useState } from 'react';
import Link from 'next/link';

const DEFAULT_COVERS = [
  '/assets/work/window-light-portraits.jpg',
  '/assets/work/studio-fashion-editorial.jpg',
  '/assets/work/chrome-and-glass.jpg',
  '/assets/environments/hero-studio-backdrop.jpg',
];

export default function InsightsInteractive({ insights }) {
  const tags = useMemo(
    () => ['All', ...Array.from(new Set(insights.map((a) => a.tag).filter(Boolean)))],
    [insights]
  );
  const [activeTag, setActiveTag] = useState('All');
  const [hoverIdx, setHoverIdx] = useState(null);
  const floatRef = useRef(null);

  const filtered = useMemo(() => {
    if (activeTag === 'All') return insights;
    return insights.filter((a) => a.tag === activeTag);
  }, [activeTag, insights]);

  const moveFloat = (e) => {
    const el = floatRef.current;
    if (!el) return;
    const maxX = Math.max(16, window.innerWidth - el.offsetWidth - 24);
    const maxY = Math.max(16, window.innerHeight - el.offsetHeight - 16);
    const px = Math.min(maxX, e.clientX + 28);
    const py = Math.max(16, Math.min(maxY, e.clientY - el.offsetHeight / 2));
    const tilt = Math.max(-6, Math.min(6, (e.movementX || 0) * 0.25));
    el.style.transform = `translate3d(${px}px, ${py}px, 0) rotate(${tilt.toFixed(1)}deg)`;
  };

  return (
    <section>
      <div className="sp-work-bar">
        <div className="sp-filters" role="tablist" aria-label="Filter studio notes">
          {tags.map((tag) => (
            <button
              key={tag}
              type="button"
              role="tab"
              aria-selected={activeTag === tag}
              className={`sp-filter${activeTag === tag ? ' is-on' : ''}`}
              onClick={() => setActiveTag(tag)}
            >
              <span>{tag}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="sp-index" onMouseMove={moveFloat} onMouseLeave={() => setHoverIdx(null)}>
        {filtered.map((a, i) => (
          <Link
            key={a.slug}
            href={`/insights/${a.slug}`}
            className={`sp-index__row sp-index__row--compact sp-insight-row${hoverIdx === i ? ' is-hot' : ''}`}
            data-cursor="Read"
          >
            <span className="sp-index__num">{String(i + 1).padStart(2, '0')}</span>
            <span
              className="sp-index__title"
              onMouseEnter={() => setHoverIdx(i)}
              onMouseLeave={() => setHoverIdx(null)}
            >
              {a.title}
            </span>
            <span className="sp-index__tag">{a.tag} · {a.read}</span>
            <span className="sp-index__arrow">↗</span>
          </Link>
        ))}

        <div
          ref={floatRef}
          className={`sp-float-preview${hoverIdx !== null ? ' is-show' : ''}`}
          aria-hidden="true"
        >
          {hoverIdx !== null && filtered[hoverIdx] && (
            <img src={filtered[hoverIdx].image || DEFAULT_COVERS[hoverIdx % DEFAULT_COVERS.length]} alt="" />
          )}
        </div>
      </div>
    </section>
  );
}
