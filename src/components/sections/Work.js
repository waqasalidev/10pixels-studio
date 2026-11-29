'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { PROJECTS } from '@/lib/content';

/** Draggable horizontal case-study rail. Drag, use ← → keys, or the arrow buttons. */
export default function Work() {
  const wrap = useRef(null);
  const track = useRef(null);
  const api = useRef({});
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const t = track.current;
    const s = { x: 0, target: 0, step: 1, min: 0, down: false, sx: 0, st: 0, moved: 0, i: 0 };

    const measure = () => {
      const card = t.children[0];
      const gap = parseFloat(getComputedStyle(t).columnGap) || 0;
      s.step = card.offsetWidth + gap;
      s.min = -Math.max(0, t.scrollWidth - wrap.current.clientWidth);
    };
    const clamp = (v) => Math.min(0, Math.max(s.min, v));
    const snap = () => {
      const i = Math.min(PROJECTS.length - 1, Math.max(0, Math.round(-s.target / s.step)));
      s.target = clamp(-i * s.step);
    };
    const go = (d) => { s.target = clamp(s.target - d * s.step); snap(); };
    api.current.go = go;
    api.current.moved = () => s.moved;

    const tick = () => {
      s.x += (s.target - s.x) * 0.12;
      t.style.transform = `translate3d(${s.x}px,0,0)`;
      const last = PROJECTS.length - 1;
      // near the end of the rail the final card counts as active even if it can't reach the left edge
      const i = s.x <= s.min + s.step * 0.4 ? last : Math.min(last, Math.max(0, Math.round(-s.x / s.step)));
      if (i !== s.i) { s.i = i; setIdx(i); }
    };

    const down = (e) => { s.down = true; s.moved = 0; s.sx = e.clientX; s.st = s.target; wrap.current.setPointerCapture?.(e.pointerId); };
    const move = (e) => {
      if (!s.down) return;
      const dx = e.clientX - s.sx;
      s.moved = Math.max(s.moved, Math.abs(dx));
      s.target = clamp(s.st + dx);
    };
    const up = () => { if (s.down) { s.down = false; snap(); } };
    const key = (e) => {
      const r = wrap.current.getBoundingClientRect();
      if (r.top > innerHeight || r.bottom < 0) return;
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };

    measure();
    gsap.ticker.add(tick);
    const w = wrap.current;
    w.addEventListener('pointerdown', down);
    w.addEventListener('pointermove', move);
    w.addEventListener('pointerup', up);
    w.addEventListener('pointercancel', up);
    window.addEventListener('keydown', key);
    window.addEventListener('resize', measure);
    return () => {
      gsap.ticker.remove(tick);
      w.removeEventListener('pointerdown', down);
      w.removeEventListener('pointermove', move);
      w.removeEventListener('pointerup', up);
      w.removeEventListener('pointercancel', up);
      window.removeEventListener('keydown', key);
      window.removeEventListener('resize', measure);
    };
  }, []);

  const step = useCallback((d) => api.current.go?.(d), []);
  const p = PROJECTS[idx];

  return (
    <section id="work" className="work">
      <div className="work__head">
        <h2 className="h2">Selected work</h2>
        <Link className="pill pill--ghost" href="/projects">All work</Link>
      </div>

      <div ref={wrap} className="work__rail" data-cursor="Drag">
        <div ref={track} className="work__track">
          {PROJECTS.map((pr, i) => (
            <Link
              key={pr.slug}
              href={`/projects/${pr.slug}`}
              draggable={false}
              className={`card${i === idx ? ' is-on' : ''}`}
              onClick={(e) => { if (api.current.moved?.() > 6) e.preventDefault(); }}
            >
              <div className={`card__media${pr.contain ? ' card__media--poster' : ''}`}>
                <span className="card__tag">{pr.tag}</span>
                <img src={pr.image} alt="" draggable={false} style={{ objectPosition: pr.pos }} />
              </div>
              <div className="card__meta">
                <span className="label">{pr.tag}</span>
                <h3 className="card__title">{pr.title}</h3>
              </div>
            </Link>
          ))}
        </div>
      </div>

      <div className="work__foot">
        <span className="work__count">
          {String(idx + 1).padStart(2, '0')} / {String(PROJECTS.length).padStart(2, '0')}
        </span>
        <span className="label work__hint">Drag to explore, or use ← → keys</span>
        <div className="work__btns">
          <button className="round" onClick={() => step(-1)} aria-label="Previous">←</button>
          <button className="round" onClick={() => step(1)} aria-label="Next">→</button>
        </div>
        <span className="label work__year">{p.year}</span>
      </div>
    </section>
  );
}
