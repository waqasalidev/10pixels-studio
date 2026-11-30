'use client';

import { useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t) => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;
const normDeg = (deg) => (((deg % 360) + 540) % 360) - 180;

const DEMO = Array.from({ length: 8 }, (_, i) => ({
  title: `Project ${String(i + 1).padStart(2, '0')}`,
  tag: 'Studio',
  href: '/projects',
  src: '',
}));

/**
 * ProjectsOrbit:
 *  - Phase 1 (top half of scroll): Diagonal 3D orbiting landscape ring (auto-rotates + drag + scroll boost).
 *  - Phase 2 (lower half of scroll): Smoothly flattens and morphs into a crisp 3x2 showcase grid.
 */
export default function ProjectsOrbit({ projects = DEMO, title = 'Selected work', className = '' }) {
  const wrap = useRef(null);
  const bg = useRef(null);
  const ring = useRef(null);
  const label = useRef(null);
  const draggedRef = useRef(false);

  const items = useMemo(() => {
    const list = projects?.length ? projects : DEMO;
    if (list.length >= 8) return list.slice(0, 10);
    const out = [];
    while (out.length < 8) {
      out.push(list[out.length % list.length]);
    }
    return out;
  }, [projects]);

  useEffect(() => {
    const el = wrap.current, rg = ring.current;
    if (!el || !rg) return;
    const cards = [...rg.children];
    const n = cards.length, step = 360 / n;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const st = {
      rot: 0, scrollRot: 0, autoRot: 0, vel: 0, auto: 6, hover: false, drag: false,
      lx: 0, moved: 0, visible: true, last: 0,
      front: -1, R: 600, cw: 300, w: 1200, h: 800, morph: reduced ? 1 : 0,
      gridSlots: [],
    };
    let raf = 0;

    const layout = () => {
      const w = el.clientWidth;
      const h = window.innerHeight || 800;
      st.w = w;
      st.h = h;
      const cw = w < 640 ? Math.max(190, w * 0.56) : Math.min(400, Math.max(230, w * 0.27));
      st.cw = cw;
      st.R = Math.round((cw / 2) / Math.tan(Math.PI / n) * 1.18);
      el.style.setProperty('--card-w', `${cw}px`);

      // Compute 3x2 (desktop) or 2x3 (mobile) target grid slots for first 6 cards
      const isMobile = w < 720;
      const cols = isMobile ? 2 : 3;
      const rows = isMobile ? 3 : 2;
      const pad = isMobile ? 20 : Math.min(64, w * 0.05);
      const gap = isMobile ? 12 : 20;
      const maxW = (w - pad * 2 - gap * (cols - 1)) / cols;
      const maxH = ((h * 0.72) - gap * (rows - 1)) / rows;
      const gw = Math.min(maxW, (maxH * 16) / 10, 420);
      const gh = (gw * 10) / 16;

      st.gridSlots = cards.map((_, i) => {
        if (i >= 6) return null;
        const col = i % cols;
        const row = Math.floor(i / cols);
        return {
          tx: (col - (cols - 1) / 2) * (gw + gap),
          ty: (row - (rows - 1) / 2) * (gh + gap),
          scale: gw / cw,
        };
      });
    };

    const getScrollState = () => {
      if (reduced) return { scrollRot: 0, morph: 1 };
      const r = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const p = clamp(-r.top / scrollable, 0, 1);
      // 0..0.60 = full 360° rotation; 0.60..0.88 = smooth morph into 3x2 grid
      const orbitP = clamp(p / 0.60, 0, 1);
      const morph = smooth(clamp((p - 0.60) / 0.28, 0, 1));
      return { scrollRot: -orbitP * 360, morph };
    };

    const paint = () => {
      const { scrollRot, morph: t } = getScrollState();
      st.scrollRot = scrollRot;
      st.morph = t;
      const totalRot = st.scrollRot + st.autoRot;
      st.rot = totalRot;

      const baseRot = normDeg(totalRot);
      const ringTz = lerp(-st.R, 0, t);
      const ringRz = lerp(-13, 0, t);
      const ringRx = lerp(11, 0, t);
      const ringRy = lerp(baseRot, 0, t);
      rg.style.transform = `translateZ(${ringTz.toFixed(1)}px) rotateZ(${ringRz.toFixed(2)}deg) rotateX(${ringRx.toFixed(2)}deg) rotateY(${ringRy.toFixed(2)}deg)`;

      if (bg.current) bg.current.style.opacity = String(1 - t);
      if (label.current) label.current.style.opacity = String(1 - t);

      let best = 0, bi = 0;
      for (let i = 0; i < n; i++) {
        const orbitAngle = i * step;
        const a = normDeg(orbitAngle + totalRot);
        const f = (Math.cos((a * Math.PI) / 180) + 1) / 2;

        const slot = st.gridSlots[i];
        if (slot) {
          const cardRy = lerp(normDeg(orbitAngle), 0, t);
          const cardTz = lerp(st.R, 0, t);
          const cardTx = lerp(0, slot.tx, t);
          const cardTy = lerp(0, slot.ty, t);
          const cardScale = lerp(1, slot.scale, t);
          cards[i].style.transform = `translate3d(${cardTx.toFixed(1)}px, ${cardTy.toFixed(1)}px, ${cardTz.toFixed(1)}px) rotateY(${cardRy.toFixed(2)}deg) scale(${cardScale.toFixed(3)})`;
          const op = lerp(0.48 + 0.52 * f, 1, t);
          cards[i].style.opacity = op.toFixed(2);
          cards[i].style.pointerEvents = 'auto';
          cards[i].style.filter = (f > 0.97 || t > 0.6) ? 'none' : `brightness(${lerp(0.68 + 0.32 * f, 1, t).toFixed(2)})`;
        } else {
          cards[i].style.transform = `rotateY(${orbitAngle}deg) translateZ(${st.R}px)`;
          const op = (0.48 + 0.52 * f) * (1 - t);
          cards[i].style.opacity = op.toFixed(2);
          cards[i].style.pointerEvents = t > 0.5 ? 'none' : 'auto';
          cards[i].style.filter = f > 0.97 ? 'none' : `brightness(${(0.68 + 0.32 * f).toFixed(2)})`;
        }

        if (f > best) { best = f; bi = i; }
      }

      if (bi !== st.front) {
        st.front = bi;
        if (label.current) {
          label.current.textContent = `${String(bi + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}  ${items[bi]?.title || ''}`;
        }
      }
    };

    const frame = (t) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (t - st.last) / 1000 || 0.016);
      st.last = t;
      if (!st.visible) return;
      if (!st.drag && st.morph < 0.85) {
        st.vel *= Math.exp(-3 * dt);
        st.autoRot += (st.hover ? st.auto * 0.25 : st.auto) * dt + st.vel * dt * 10;
      }
      paint();
    };

    const down = (e) => {
      if (st.morph > 0.7) return;
      st.drag = true;
      st.lx = e.clientX;
      st.moved = 0;
      draggedRef.current = false;
      st.vel = 0;
      el.setPointerCapture?.(e.pointerId);
      el.classList.add('is-drag');
    };
    const move = (e) => {
      if (!st.drag) return;
      const dx = e.clientX - st.lx;
      st.lx = e.clientX;
      st.moved += Math.abs(dx);
      if (st.moved > 6) draggedRef.current = true;
      st.autoRot += dx * 0.22;
      st.vel = dx * 3.2;
    };
    const up = () => {
      st.drag = false;
      el.classList.remove('is-drag');
    };
    const enter = () => { st.hover = true; };
    const leave = () => { st.hover = false; };

    layout();
    paint();
    const ro = new ResizeObserver(() => { layout(); paint(); });
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => { st.visible = e.isIntersecting; }, { rootMargin: '150px' });
    io.observe(el);
    if (!reduced) {
      raf = requestAnimationFrame(frame);
      el.addEventListener('pointerdown', down);
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerup', up);
      el.addEventListener('pointercancel', up);
      el.addEventListener('pointerenter', enter);
      el.addEventListener('pointerleave', leave);
    }
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      el.removeEventListener('pointerenter', enter);
      el.removeEventListener('pointerleave', leave);
    };
  }, [items]);

  return (
    <section ref={wrap} className={`po ${className}`} data-cursor="Drag" aria-label="Selected projects">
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
                key={`${p.slug || i}-${i}`}
                className="po__card"
                href={p.href || (p.slug ? `/projects/${p.slug}` : '#')}
                draggable={false}
                aria-label={p.title}
                onClick={(e) => {
                  if (draggedRef.current) e.preventDefault();
                }}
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
      </div>
    </section>
  );
}
