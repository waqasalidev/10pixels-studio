'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

/** Normal pointer stays visible with a smooth trailing circle around it (no dot, no text). */
export default function Cursor() {
  const circle = useRef(null);
  const [active, setActive] = useState(false);
  const [down, setDown] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return;
    document.documentElement.classList.add('has-cursor');

    const x = gsap.quickTo(circle.current, 'x', { duration: 0.28, ease: 'power3.out' });
    const y = gsap.quickTo(circle.current, 'y', { duration: 0.28, ease: 'power3.out' });

    let lastActive = false;
    let lastTarget = null;
    let shown = false;

    const move = (e) => {
      if (!shown) {
        shown = true;
        setVisible(true);
      }
      x(e.clientX);
      y(e.clientY);

      if (e.target === lastTarget) return;
      lastTarget = e.target;
      const interactive = Boolean(
        e.target.closest?.('a, button, [data-cursor], .card, .strip, .mem, input, select, textarea')
      );
      if (interactive !== lastActive) {
        lastActive = interactive;
        setActive(interactive);
      }
    };

    const onDown = () => setDown(true);
    const onUp = () => setDown(false);
    const onLeave = () => { shown = false; setVisible(false); };

    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('mouseleave', onLeave);
      document.documentElement.classList.remove('has-cursor');
    };
  }, []);

  const cls = [
    visible && 'is-visible',
    active && 'is-active',
    down && 'is-down',
  ].filter(Boolean).join(' ');

  return (
    <div className={`cursor-wrap ${cls}`} aria-hidden="true">
      <div ref={circle} className="cursor__circle" />
    </div>
  );
}
