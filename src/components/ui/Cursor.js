'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

/** Follower cursor. Grows and shows a label over [data-cursor] elements. Skipped on touch. */
export default function Cursor() {
  const dot = useRef(null);
  const [label, setLabel] = useState('');

  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return;
    document.documentElement.classList.add('has-cursor');
    const x = gsap.quickTo(dot.current, 'x', { duration: 0.35, ease: 'power3' });
    const y = gsap.quickTo(dot.current, 'y', { duration: 0.35, ease: 'power3' });

    let last = '';
    let lastTarget = null;
    const move = (e) => {
      x(e.clientX);
      y(e.clientY);
      if (e.target === lastTarget) return;
      lastTarget = e.target;
      const t = e.target.closest?.('[data-cursor]');
      const next = t ? t.getAttribute('data-cursor') : '';
      if (next !== last) {
        last = next;
        setLabel(next);
      }
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => {
      window.removeEventListener('pointermove', move);
      document.documentElement.classList.remove('has-cursor');
    };
  }, []);

  return (
    <div ref={dot} className={`cursor${label ? ' is-active' : ''}`} aria-hidden="true">
      <span className="cursor__dot" />
      <span className="cursor__pill">
        <span>{label}</span>
        <i>{label.toLowerCase() === 'drag' ? '↔' : '↗'}</i>
      </span>
    </div>
  );
}
