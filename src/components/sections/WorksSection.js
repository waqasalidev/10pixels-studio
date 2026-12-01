'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';

/**
 * "Our works": big project names in a list. Hovering a row shows its image floating next to the pointer
 * (it follows with a soft delay and tilts with the speed), the other rows dim, the name slides and turns gold.
 * On touch screens there is no hover, so every row shows its thumbnail instead.
 */
const DEMO = ['Aurora Bank', 'Northwind', 'Kaito Studio', 'Pulse Fitness', 'Lumen Health', 'Orbit Coffee']
  .map((title, i) => ({
    title,
    tag: ['Website', 'Branding', 'Web App', 'UI/UX', 'Website', 'Branding'][i],
    year: String(2026 - (i % 3)),
    href: '/projects',
    src: '',
  }));

export default function WorksSection({ works = DEMO, title = 'Our works', allHref = '/projects', allLabel = 'All work ↗', className = '' }) {
  const wrap = useRef(null);
  const pv = useRef(null);

  useEffect(() => {
    const el = wrap.current, box = pv.current;
    if (!el || !box) return;
    const rows = [...el.querySelectorAll('.ws__row')];
    const imgs = [...box.children];
    const canHover = window.matchMedia('(hover: hover)').matches;
    const st = { x: -999, y: 0, tx: -999, ty: 0, on: false, raf: 0, last: 0 };

    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) {
        const i = rows.indexOf(e.target);
        e.target.style.transitionDelay = `${(i % 4) * 70}ms`;
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    }), { threshold: 0.15 });
    rows.forEach((r) => io.observe(r));
    if (!canHover) return () => io.disconnect();

    const loop = (t) => {
      const dt = Math.min(0.05, (t - st.last) / 1000 || 0.016);
      st.last = t;
      const k = 1 - Math.exp(-10 * dt);
      const vx = (st.tx - st.x) * k;
      st.x += vx;
      st.y += (st.ty - st.y) * k;
      const tilt = Math.max(-6, Math.min(6, vx * 0.35));
      const maxX = Math.max(16, window.innerWidth - box.offsetWidth - 24);
      const maxY = Math.max(16, window.innerHeight - box.offsetHeight - 16);
      const px = Math.min(maxX, st.x + 32);
      const py = Math.max(16, Math.min(maxY, st.y - box.offsetHeight / 2));
      box.style.transform = `translate3d(${px.toFixed(1)}px,${py.toFixed(1)}px,0) rotate(${tilt.toFixed(2)}deg)`;
      if (st.on || Math.abs(vx) > 0.05) st.raf = requestAnimationFrame(loop);
      else st.raf = 0;
    };
    const kick = () => { if (!st.raf) { st.last = performance.now(); st.raf = requestAnimationFrame(loop); } };
    const move = (e) => { st.tx = e.clientX; st.ty = e.clientY; if (!st.on) { st.x = st.tx; st.y = st.ty; } kick(); };
    const enter = (i) => () => { st.on = true; box.classList.add('is-on'); imgs.forEach((m, k) => m.classList.toggle('is-on', k === i)); kick(); };
    const leave = () => { st.on = false; box.classList.remove('is-on'); };
    const list = el.querySelector('.ws__list');
    const rowCleanups = rows.map((r, i) => {
      const f = enter(i);
      const textTarget = r.querySelector('.ws__name') || r;
      const linkTarget = r.querySelector('a') || r;
      textTarget.addEventListener('pointerenter', f);
      textTarget.addEventListener('pointerleave', leave);
      linkTarget.addEventListener('focusin', f);
      linkTarget.addEventListener('focusout', leave);
      return () => {
        textTarget.removeEventListener('pointerenter', f);
        textTarget.removeEventListener('pointerleave', leave);
        linkTarget.removeEventListener('focusin', f);
        linkTarget.removeEventListener('focusout', leave);
      };
    });
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    list?.addEventListener('pointerleave', leave);
    return () => {
      io.disconnect();
      cancelAnimationFrame(st.raf);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
      list?.removeEventListener('pointerleave', leave);
      rowCleanups.forEach((fn) => fn());
    };
  }, [works]);

  const ph = (i) => ({ '--h': i * (360 / Math.max(1, works.length)) });
  return (
    <section ref={wrap} id="work" className={`ws ${className}`} aria-label={title}>
      <header className="ws__head">
        <h2 className="ws__title">{title}</h2>
        <Link className="ws__all" href={allHref}>{allLabel}</Link>
      </header>
      <ul className="ws__list">
        {works.map((w, i) => (
          <li key={w.slug || i} className="ws__row">
            <Link href={w.href || '#'}>
              <span className="ws__no">{String(i + 1).padStart(2, '0')}</span>
              <span className="ws__name">{w.title}</span>
              <span className="ws__tag">{w.tag}</span>
              <span className="ws__year">{w.year}</span>
              <span className="ws__arrow" aria-hidden="true">↗</span>
              {w.src ? <img className="ws__thumb" src={w.src} alt="" loading="lazy" /> : <span className="ws__thumb ws__ph" style={ph(i)} />}
            </Link>
          </li>
        ))}
      </ul>
      <div ref={pv} className="ws__pv" aria-hidden="true">
        {works.map((w, i) => (w.src ? <img key={w.slug || i} src={w.src} alt="" /> : <span key={w.slug || i} className="ws__ph" style={ph(i)} />))}
      </div>
    </section>
  );
}
