'use client';

import { useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';

/**
 * Projects ring: project images travel round a 3D circle and swing past the viewer (idea from trionn.com).
 *  - Turns by itself. Scrolling the page speeds it up, drag (mouse or finger) spins it, hover slows it down.
 *  - The image at the front is bright and sharp, the ones at the back are dim and small.
 */
const DEMO = Array.from({ length: 10 }, (_, i) => ({
  title: `Project ${String(i + 1).padStart(2, '0')}`,
  tag: 'Studio',
  href: '/projects',
  src: '',
}));

export default function ProjectsOrbit({ projects = DEMO, title = 'Selected work', className = '' }) {
  const wrap = useRef(null);
  const ring = useRef(null);
  const label = useRef(null);
  const draggedRef = useRef(false);

  // Ensure at least 8 cards on the ring for balanced 3D circle geometry
  const items = useMemo(() => {
    const list = projects?.length ? projects : DEMO;
    if (list.length >= 8) return list.slice(0, 14);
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
      rot: 0, vel: 0, auto: 9, hover: false, drag: false,
      lx: 0, moved: 0, sy: window.scrollY, visible: true, last: 0, front: -1, R: 600,
    };
    let raf = 0;

    const layout = () => {
      const w = el.clientWidth;
      const cw = w < 640 ? Math.max(190, w * 0.56) : Math.min(420, Math.max(230, w * 0.28));
      st.R = Math.round((cw / 2) / Math.tan(Math.PI / n) * 1.18);
      el.style.setProperty('--card-w', `${cw}px`);
      cards.forEach((c, i) => {
        c.style.transform = `rotateY(${i * step}deg) translateZ(${st.R}px)`;
      });
    };

    const paint = () => {
      rg.style.transform = `translateZ(${-st.R}px) rotateZ(-13deg) rotateX(11deg) rotateY(${st.rot}deg)`;
      let best = 0, bi = 0;
      for (let i = 0; i < n; i++) {
        const a = (((i * step + st.rot) % 360) + 540) % 360 - 180;
        const f = (Math.cos(a * Math.PI / 180) + 1) / 2;
        cards[i].style.opacity = (0.18 + 0.82 * f).toFixed(2);
        cards[i].style.filter = f > 0.97 ? 'none' : `brightness(${(0.45 + 0.55 * f).toFixed(2)})`;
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
      const sy = window.scrollY;
      st.vel += (sy - st.sy) * 0.06;
      st.sy = sy;
      if (!st.drag) {
        st.vel *= Math.exp(-3 * dt);
        st.rot += (st.hover ? st.auto * 0.25 : st.auto) * dt + st.vel * dt * 10;
      }
      paint();
    };

    const down = (e) => {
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
      st.rot += dx * 0.22;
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
      <div className="po__bg" aria-hidden="true">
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
                <img src={p.src || p.image} alt={p.title} draggable={false} loading="lazy" />
              ) : (
                <span className="po__ph" style={{ '--h': i * (360 / items.length) }} />
              )}
              {p.tag ? <span className="po__tag">{p.tag}</span> : null}
            </Link>
          ))}
        </div>
      </div>
      <p ref={label} className="po__label label" aria-live="off" />
    </section>
  );
}
