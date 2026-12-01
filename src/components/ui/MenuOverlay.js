'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import gsap from 'gsap';
import { MENU, SITE } from '@/lib/content';
import { audio } from '@/lib/audio';
import { openBooking } from '@/lib/ui';
import ThemeSwitch from './ThemeSwitch';

export default function MenuOverlay({ open, onClose }) {
  const root = useRef(null);
  const path = usePathname();
  const first = useRef(true);

  useEffect(() => {
    const el = root.current;
    if (first.current) { first.current = false; return; }
    audio.whoosh(open);
    gsap.killTweensOf(el);
    gsap.killTweensOf('.menu__link');
    if (open) {
      window.__lenis?.stop();
      gsap.set(el, { visibility: 'visible', pointerEvents: 'auto' });
      gsap.fromTo(el, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.9, ease: 'power4.inOut' });
      gsap.fromTo('.menu__link', { yPercent: 110 }, { yPercent: 0, duration: 0.9, ease: 'power4.out', stagger: 0.06, delay: 0.35 });
    } else {
      if (document.documentElement.dataset.loading !== '1') window.__lenis?.start();
      gsap.set(el, { pointerEvents: 'none' });
      gsap.to(el, {
        clipPath: 'inset(0 0 100% 0)', duration: 0.7, ease: 'power4.inOut',
        onComplete: () => gsap.set(el, { visibility: 'hidden' }),
      });
    }
  }, [open]);

  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && open && onClose();
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [open, onClose]);

  return (
    <div ref={root} className="menu" aria-hidden={!open} data-lenis-prevent style={{ visibility: 'hidden' }}>
      <nav className="menu__nav" aria-label="Pages">
        <span className="label">Pages</span>
        {MENU.map((m, i) => (
          <Link key={m.href} href={m.href} onClick={onClose} className={`menu__row${path === m.href ? ' is-here' : ''}`} data-cursor="Go">
            <span className="menu__link">
              <sup>{String(i + 1).padStart(2, '0')}</sup> {m.label}
            </span>
          </Link>
        ))}
      </nav>
      <div className="menu__foot">
        <ThemeSwitch />
        <a className="label" href={`mailto:${SITE.email}`}>{SITE.email}</a>
        <button className="pill" onClick={() => { onClose(); setTimeout(openBooking, 500); }}>
          <span>Book an appointment</span>
          <span className="arrow-diag" aria-hidden="true">↗</span>
        </button>
      </div>
    </div>
  );
}
