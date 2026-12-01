'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import gsap from 'gsap';
import { SITE } from '@/lib/content';

const EXIT_DELAY_HOME = 1850;
const EXIT_DELAY_OTHER = 1450;

/**
 * First-visit loader. On the home page it waits for the 4K EXR panorama
 * (the hero), then warms the film frames in the background.
 */
export default function Loader() {
  const root = useRef(null);
  const path = usePathname();
  const [gone, setGone] = useState(false);

  useEffect(() => {
    let finished = false;

    const finish = () => {
      if (finished) return;
      finished = true;
      const brand = root.current?.querySelector('.loader__brand');
      const tl = gsap.timeline({
        onStart: () => {
          delete document.documentElement.dataset.loading;
          window.__lenis?.start();
        },
        onComplete: () => setGone(true),
      });
      if (brand) {
        tl.to(brand, {
          scale: 1.06,
          opacity: 0,
          duration: 0.26,
          ease: 'power2.in',
        });
      }
      tl.to(
        root.current,
        {
          clipPath: 'inset(0% 0% 100% 0%)',
          duration: 0.52,
          ease: 'power4.inOut',
        },
        brand ? '-=0.08' : 0
      );
    };

    const t = setTimeout(finish, path === '/' ? EXIT_DELAY_HOME : EXIT_DELAY_OTHER);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (gone) return null;
  return (
    <div ref={root} className="loader" aria-live="polite" aria-label={SITE.name}>
      <div className="loader__brand">
        <div className="loader__mark-wrap" aria-hidden="true">
          <img src="/10pixels Favicon.png" alt="" className="loader__mark loader__mark--one" />
          <img src="/10pixels Favicon.png" alt="" className="loader__mark loader__mark--zero" />
          <img src="/10pixels Favicon.png" alt="" className="loader__mark loader__mark--dot" />
        </div>
        <div className="loader__wordmark" aria-hidden="true">
          <img src="/10pixels logo.png" alt="" className="loader__wordmark-img" />
        </div>
      </div>
    </div>
  );
}
