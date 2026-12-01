'use client';

import { useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t) => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;

const DEMO = Array.from({ length: 6 }, (_, i) => ({
  title: `Project ${String(i + 1).padStart(2, '0')}`,
  tag: 'Studio',
  href: '/projects',
  src: '',
}));

/**
 * ProjectsOrbit (100% Scroll-Driven):
 *  - Moves ONLY when scrolling (no auto-movement).
 *  - Phase 1: Projects enter in a clean diagonal line from the right side of the screen as you scroll.
 *  - Phase 2: All 6 projects smoothly align into a crisp 3x2 showcase grid (2x3 on mobile).
 */
export default function ProjectsOrbit({
  projects = DEMO,
  title = 'Selected work',
  allHref = '/work',
  allLabel = 'All works ↗',
  className = '',
}) {
  const wrap = useRef(null);
  const bg = useRef(null);
  const ring = useRef(null);
  const label = useRef(null);
  const cta = useRef(null);

  const items = useMemo(() => {
    const list = projects?.length ? projects : DEMO;
    return list.slice(0, 6);
  }, [projects]);

  useEffect(() => {
    const el = wrap.current, rg = ring.current;
    if (!el || !rg) return;
    const cards = [...rg.children];
    const n = cards.length;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const st = {
      w: 1200, h: 800, cw: 340,
      curP: reduced ? 1 : 0,
      targetP: reduced ? 1 : 0,
      front: -1,
      gridSlots: [],
    };
    let raf = 0;

    const layout = () => {
      const w = el.clientWidth;
      const h = window.innerHeight || 800;
      st.w = w;
      st.h = h;
      const isMobile = w < 720;
      const cw = isMobile ? Math.max(200, w * 0.62) : Math.min(420, Math.max(250, w * 0.29));
      st.cw = cw;
      el.style.setProperty('--card-w', `${cw}px`);

      const cols = isMobile ? 2 : 3;
      const rows = isMobile ? 3 : 2;
      const pad = isMobile ? 20 : Math.min(64, w * 0.05);
      const gap = isMobile ? 12 : 20;
      const maxW = (w - pad * 2 - gap * (cols - 1)) / cols;
      const maxH = ((h * 0.72) - gap * (rows - 1)) / rows;
      const gw = Math.min(maxW, (maxH * 16) / 10, 420);
      const gh = (gw * 10) / 16;

      st.gridSlots = cards.map((_, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        return {
          tx: (col - (cols - 1) / 2) * (gw + gap),
          ty: (row - (rows - 1) / 2) * (gh + gap),
          scale: gw / cw,
        };
      });
    };

    const readProgress = () => {
      if (reduced) return 1;
      const r = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      return clamp(-r.top / scrollable, 0, 1);
    };

    const paint = (p) => {
      // 0..0.62 = line-wise along an upward-curving arc on mouse scroll; 0.62..0.90 = morph to 3x2 grid
      const orbitP = clamp(p / 0.62, 0, 1);
      const t = smooth(clamp((p - 0.62) / 0.28, 0, 1));

      if (bg.current) bg.current.style.opacity = String(1 - t);
      if (label.current) label.current.style.opacity = String(1 - t);
      if (cta.current) {
        const ctaP = smooth(clamp((p - 0.86) / 0.1, 0, 1));
        cta.current.style.opacity = String(ctaP);
        cta.current.style.transform = `translateY(${((1 - ctaP) * 14).toFixed(1)}px)`;
        cta.current.style.pointerEvents = ctaP > 0.5 ? 'auto' : 'none';
        cta.current.style.visibility = ctaP > 0.02 ? 'visible' : 'hidden';
      }

      const arcR = Math.max(st.w * 0.68, 520);
      const stepAng = 0.44; // radians between cards along the arc
      const startAng = 1.15; // enters from right side
      const endAng = -(n - 1) * stepAng + 0.55; // sweeps all cards through center and curves upward on the left
      const baseAng = lerp(startAng, endAng, orbitP);

      let bestDist = Infinity;
      let bi = 0;

      for (let i = 0; i < n; i++) {
        const theta = baseAng + i * stepAng;
        const arcX = arcR * Math.sin(theta);
        const arcY = arcR * (Math.cos(theta) - 1) * 0.72; // negative on both sides -> curves UPWARD
        const arcZ = -Math.abs(theta) * 90;
        const arcRotZ = -(theta * 180) / Math.PI * 0.45;
        const arcRotY = -(theta * 180) / Math.PI * 0.22;

        if (Math.abs(theta) < bestDist) {
          bestDist = Math.abs(theta);
          bi = i;
        }

        const slot = st.gridSlots[i];
        const tx = lerp(arcX, slot.tx, t);
        const ty = lerp(arcY, slot.ty, t);
        const tz = lerp(arcZ, 0, t);
        const rotZ = lerp(arcRotZ, 0, t);
        const rotY = lerp(arcRotY, 0, t);
        const sc = lerp(1, slot.scale, t);

        cards[i].style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, ${tz.toFixed(1)}px) rotateZ(${rotZ.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
        cards[i].style.opacity = '1';
        cards[i].style.filter = 'none';
      }

      if (bi !== st.front) {
        st.front = bi;
        if (label.current) {
          label.current.textContent = `${String(bi + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}  ${items[bi]?.title || ''}`;
        }
      }
    };

    const tick = () => {
      raf = 0;
      const diff = st.targetP - st.curP;
      if (Math.abs(diff) < 0.0004) {
        st.curP = st.targetP;
        paint(st.curP);
        return;
      }
      st.curP += diff * 0.18;
      paint(st.curP);
      raf = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      st.targetP = readProgress();
      if (!raf) raf = requestAnimationFrame(tick);
    };

    layout();
    st.targetP = st.curP = readProgress();
    paint(st.curP);

    const ro = new ResizeObserver(() => {
      layout();
      paint(st.curP);
    });
    ro.observe(el);
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      if (raf) cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, [items]);

  return (
    <section ref={wrap} className={`po ${className}`} aria-label="Selected projects">
      <div className="po__pin">
        <div ref={bg} className="po__bg" aria-hidden="true">
          <span className="po__orbit" />
          <h2 className="po__title" data-blast>
            <span>Selected</span>
            <span>Work</span>
          </h2>
        </div>
        <div className="po__stage">
          <div ref={ring} className="po__ring">
            {items.map((p, i) => (
              <Link
                key={p.slug || i}
                className="po__card"
                href={p.href || (p.slug ? `/projects/${p.slug}` : '#')}
                draggable={false}
                aria-label={p.title}
              >
                {p.src || p.image ? (
                  <img src={p.src || p.image} alt={p.title} draggable={false} />
                ) : (
                  <span className="po__ph" style={{ '--h': i * (360 / items.length) }} />
                )}
                {p.tag ? <span className="po__tag">{p.tag}</span> : null}
              </Link>
            ))}
          </div>
        </div>
        <p ref={label} className="po__label label" aria-live="off" />
        {allHref ? (
          <div ref={cta} className="po__cta">
            <Link className="po__all" href={allHref}>
              {allLabel}
            </Link>
          </div>
        ) : null}
      </div>
    </section>
  );
}
