'use client';

import { useEffect, useRef } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import gsap from 'gsap';
import { getFrames, loadFrames, onFrameProgress } from '@/lib/frames';
import { STUDIO_FRAMES } from '@/lib/asset-manifest';
import ReelButton from '@/components/ui/ReelButton';

gsap.registerPlugin(ScrollTrigger);

/** Pinned film: scrolling scrubs through the 192-frame studio dolly shot. */
export default function Showreel() {
  const section = useRef(null);
  const canvas = useRef(null);
  const caption = useRef(null);

  useEffect(() => {
    const c = canvas.current;
    const g = c.getContext('2d', { alpha: false });
    let frames = [];
    let current = 0;
    let raf = 0;

    const isReady = (im) => Boolean(im && (im.naturalWidth || im.width));

    const draw = (i) => {
      let im = frames[i];
      if (!isReady(im)) {
        for (let offset = 1; offset < 30; offset++) {
          if (i - offset >= 0 && isReady(frames[i - offset])) {
            im = frames[i - offset];
            break;
          }
          if (i + offset < frames.length && isReady(frames[i + offset])) {
            im = frames[i + offset];
            break;
          }
        }
      }
      if (!isReady(im)) return;
      const iw = im.naturalWidth || im.width;
      const ih = im.naturalHeight || im.height;
      g.imageSmoothingEnabled = true;
      g.imageSmoothingQuality = 'low';
      const s = Math.max(c.width / iw, c.height / ih);
      const w = iw * s, h = ih * s;
      g.drawImage(im, (c.width - w) / 2, (c.height - h) / 2, w, h);
    };
    const scheduleDraw = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        draw(current);
      });
    };
    const resize = () => {
      c.width = Math.min(800, c.clientWidth || window.innerWidth);
      c.height = Math.round(c.width * ((c.clientHeight || window.innerHeight) / Math.max(1, c.clientWidth || window.innerWidth)));
      draw(current);
    };
    resize();
    window.addEventListener('resize', resize);

    let unsubProgress = null;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        loadFrames();
        frames = getFrames();
        scheduleDraw();
        unsubProgress = onFrameProgress(() => {
          frames = getFrames();
          scheduleDraw();
        });
      },
      { rootMargin: '800px 0px' }
    );
    io.observe(section.current);

    const st = ScrollTrigger.create({
      trigger: section.current, start: 'top top', end: 'bottom bottom',
      onUpdate: ({ progress: p }) => {
        const i = Math.round(p * (STUDIO_FRAMES.count - 1));
        if (i !== current) { current = i; scheduleDraw(i); }
        const a = p < 0.12 ? p / 0.12 : p > 0.9 ? (1 - p) / 0.1 : 1;
        if (caption.current) caption.current.style.opacity = Math.max(0, Math.min(1, a));
      },
    });
    return () => {
      io.disconnect();
      if (unsubProgress) unsubProgress();
      st.kill();
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <section ref={section} className="reel">
      <div className="reel__pin">
        <canvas ref={canvas} className="reel__canvas" />
        <div className="reel__shade" />
        <div ref={caption} className="reel__caption">
          <span className="label">Showreel</span>
          <h2 className="h2"><span className="t-slant">One shot</span>,<br />every frame earned.</h2>
          <ReelButton />
        </div>
      </div>
    </section>
  );
}
