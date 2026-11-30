'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import MenuOverlay from './MenuOverlay';
import PixelsWordmark from './PixelsWordmark';
import { SITE } from '@/lib/content';
import { openBooking } from '@/lib/ui';

export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [overHero, setOverHero] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    const inEl = (el, y) => {
      if (!el) return false;
      const r = el.getBoundingClientRect();
      return r.top <= 74 && r.bottom >= 20;
    };

    const onScroll = () => {
      const y = window.scrollY;
      const rj = document.querySelector('.rj');
      const hero = document.getElementById('top');
      const studio = document.getElementById('studio');
      const overVisual =
        pathname === '/studio' ||
        inEl(rj, y) ||
        inEl(hero, y) ||
        inEl(studio, y);

      if (overVisual) {
        setOverHero(true);
        setScrolled(false);
      } else {
        setOverHero(false);
        setScrolled(y > 40);
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [pathname]);

  const cls = [
    'header',
    scrolled && 'is-scrolled',
    overHero && !open && 'is-hero',
    open && 'is-menu-open',
  ].filter(Boolean).join(' ');

  return (
    <>
      <header className={cls}>
        <Link href="/" className="header__logo" aria-label={SITE.name} data-cursor="Home" onClick={() => setOpen(false)}>
          <img src="/10pixels logo.png" alt={SITE.name} className="header__logo-img" />
          <span className="header__logo-reveal" aria-hidden="true">
            <img src="/10pixels Favicon.png" alt="" className="header__logo-fav" />
            <span className="header__logo-type">
              <PixelsWordmark className="header__logo-wordmark" />
            </span>
          </span>
        </Link>
        <div className="header__right">
          <button
            type="button"
            className="pill pill--ghost header__cta"
            onClick={() => { setOpen(false); openBooking(); }}
            data-cursor="Say hi"
          >
            <span>Book a call</span>
            <span className="arrow-diag" aria-hidden="true">↗</span>
          </button>
          <button
            type="button"
            className="menu-btn"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            <span className="menu-btn__icon" aria-hidden="true">
              <span />
              <span />
            </span>
            <span>{open ? 'Close' : 'Menu'}</span>
          </button>
        </div>
      </header>
      <MenuOverlay open={open} onClose={() => setOpen(false)} />
    </>
  );
}
