'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { audio } from '@/lib/audio';

const SECTION_MOOD = [
  ['.rj', 'space'],
  ['.hero', 'hero'],
  ['.reel', 'showreel'],
  ['.shutter', 'shutter'],
  ['.studio', 'studio'],
  ['.flist, .pscroll, .services, .contact', 'work'],
];

function routeMood(path) {
  if (!path || path === '/') return 'space';
  if (path.startsWith('/studio')) return 'studio';
  if (path.startsWith('/projects')) return 'projects';
  if (path.startsWith('/services')) return 'services';
  if (path.startsWith('/insights')) return 'insights';
  if (path.startsWith('/careers')) return 'careers';
  if (path.startsWith('/recognition')) return 'recognition';
  if (path.startsWith('/privacy-policy')) return 'privacy';
  return 'work';
}

/**
 * Soft UI ticks on hover/click + automatic background soundscape shifts per section and page.
 * Silent unless sound is on.
 */
export default function AudioFx() {
  const path = usePathname();
  const prevPath = useRef(path);

  useEffect(() => {
    let last = null;
    let lastTick = 0;
    const over = (e) => {
      const el = e.target.closest?.('a, button, [data-sound]');
      if (el && el !== last) {
        const now = performance.now();
        if (now - lastTick > 50) {
          lastTick = now;
          const isChip = el.classList.contains('chip') || el.closest('.seg');
          audio.tick(isChip ? 620 + Math.random() * 140 : 760 + Math.random() * 180, 0.025);
        }
      }
      last = el || null;
    };
    const click = (e) => {
      const el = e.target.closest?.('a, button, [data-sound]');
      if (!el) return;
      const isNav = el.tagName === 'A' || el.classList.contains('menu-btn');
      audio.tick(isNav ? 920 : 1080, 0.045);
    };
    window.addEventListener('pointerover', over);
    window.addEventListener('click', click);
    return () => {
      window.removeEventListener('pointerover', over);
      window.removeEventListener('click', click);
    };
  }, []);

  useEffect(() => {
    const moodForRoute = routeMood(path);
    audio.mood(moodForRoute);
    if (prevPath.current !== path) {
      prevPath.current = path;
      audio.pageChime(moodForRoute);
    }

    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((e) => e.isIntersecting);
        if (!hit) return;
        for (const [sel, mood] of SECTION_MOOD) {
          if (hit.target.matches(sel)) {
            audio.mood(mood);
            break;
          }
        }
      },
      { rootMargin: '-35% 0px -35% 0px', threshold: 0 }
    );

    const els = document.querySelectorAll('.rj, .hero, .reel, .shutter, .studio, .flist, .pscroll, .services, .contact');
    els.forEach((el) => io.observe(el));

    return () => io.disconnect();
  }, [path]);

  return null;
}
