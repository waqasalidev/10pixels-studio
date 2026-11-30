'use client';

import { useEffect, useRef } from 'react';

/**
 * "Our services": a numbered list of services and, next to it, a 3D CAMERA (built from plain CSS boxes, no library).
 * The camera turns to a different angle for every service, follows the pointer a little and sways when idle.
 */
const DEFAULT_SERVICES = [
  { title: 'Portrait & fashion', text: 'Headshots, personal brands, lookbooks and editorials.' },
  { title: 'Product & still life', text: 'Clean catalogue shots and expressive hero images.' },
  { title: 'Campaigns & events', text: 'Campaign imagery, launch days and events.' },
  { title: 'Studio hire', text: 'Book the space with lights, backdrops and a technician on call.' },
];

const POSE = [[-6, -28], [-16, 34], [8, 150], [-10, -152], [-30, -64], [18, 74]];

function Box({ w, h, d, cls = '', style, children }) {
  const f = (c, t, fw, fh, x = 0, y = 0) => (
    <i className={`cam__f ${c}`} style={{ width: fw, height: fh, left: x, top: y, transform: t }} />
  );
  return (
    <div className={`cam__box ${cls}`} style={{ width: w, height: h, marginLeft: -w / 2, marginTop: -h / 2, ...style }}>
      {f('is-front', `translateZ(${d / 2}px)`, w, h)}
      {f('is-back', `rotateY(180deg) translateZ(${d / 2}px)`, w, h)}
      {f('is-right', `rotateY(90deg) translateZ(${w / 2}px)`, d, h, (w - d) / 2)}
      {f('is-left', `rotateY(-90deg) translateZ(${w / 2}px)`, d, h, (w - d) / 2)}
      {f('is-top', `rotateX(90deg) translateZ(${h / 2}px)`, w, d, 0, (h - d) / 2)}
      {f('is-bottom', `rotateX(-90deg) translateZ(${h / 2}px)`, w, d, 0, (h - d) / 2)}
      {children}
    </div>
  );
}

const DISCS = Array.from({ length: 16 }, (_, i) => i);

export default function ServicesSection({ services = DEFAULT_SERVICES, title = 'Our services', className = '' }) {
  const wrap = useRef(null);
  const rig = useRef(null);
  const stage = useRef(null);

  useEffect(() => {
    const el = wrap.current, g = rig.current;
    if (!el || !g || !stage.current) return;
    const items = [...el.querySelectorAll('.sv__item')];
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const st = {
      rx: POSE[0][0], ry: POSE[0][1], tx: POSE[0][0], ty: POSE[0][1],
      px: 0, py: 0, active: 0, hold: 0, auto: 0, s: 1, visible: true, last: 0, raf: 0,
    };

    const pick = (i, user) => {
      st.active = i;
      [st.tx, st.ty] = POSE[i % POSE.length];
      st.auto = 0;
      if (user) st.hold = 5;
      items.forEach((it, k) => it.classList.toggle('is-on', k === i));
    };
    const size = () => {
      if (!stage.current) return;
      st.s = Math.max(0.5, Math.min(1.15, stage.current.clientWidth / 560));
    };
    const frame = (t) => {
      st.raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (t - st.last) / 1000 || 0.016);
      st.last = t;
      if (!st.visible) return;
      if (st.hold > 0) st.hold -= dt;
      else if ((st.auto += dt) > 3.8) pick((st.active + 1) % items.length, false);
      const k = Math.min(1, dt * 3.2), sway = reduced ? 0 : Math.sin(t / 1400);
      const dy = ((st.ty + st.px * 12 + sway * 3 - st.ry + 540) % 360) - 180;
      st.ry += dy * k;
      st.rx += (st.tx - st.py * 9 + sway * 1.5 - st.rx) * k;
      g.style.transform = `scale(${st.s}) rotateX(${st.rx.toFixed(2)}deg) rotateY(${st.ry.toFixed(2)}deg)`;
    };
    const move = (e) => {
      st.px = e.clientX / window.innerWidth - 0.5;
      st.py = e.clientY / window.innerHeight - 0.5;
    };
    const ls = items.map((it, i) => {
      const f = () => pick(i, true);
      it.addEventListener('pointerenter', f);
      it.addEventListener('focus', f);
      it.addEventListener('click', f);
      return f;
    });
    pick(0, false);
    size();
    const ro = new ResizeObserver(size);
    ro.observe(stage.current);
    const io = new IntersectionObserver(([e]) => { st.visible = e.isIntersecting; }, { rootMargin: '100px' });
    io.observe(el);
    window.addEventListener('pointermove', move, { passive: true });
    st.raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(st.raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', move);
      items.forEach((it, i) => {
        it.removeEventListener('pointerenter', ls[i]);
        it.removeEventListener('focus', ls[i]);
        it.removeEventListener('click', ls[i]);
      });
    };
  }, [services]);

  return (
    <section ref={wrap} id="services" className={`sv ${className}`} aria-label={title}>
      <div className="sv__left">
        <p className="sv__kicker label">✦ What we do</p>
        <h2 className="sv__title">{title}</h2>
        <ol className="sv__list">
          {services.map((s, i) => (
            <li key={s.slug || i}>
              <button type="button" className="sv__item">
                <span className="sv__no">{String(i + 1).padStart(2, '0')}</span>
                <span className="sv__name">{s.title}</span>
                <span className="sv__text">{s.text}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>

      <div ref={stage} className="cam" aria-hidden="true">
        <div className="cam__shadow" />
        <div ref={rig} className="cam__rig">
          <Box w={280} h={180} d={100} cls="cam__body">
            <b className="cam__logo"><i />10</b>
            <div className="cam__lens" style={{ transform: 'translate3d(14px,8px,50px)' }}>
              {DISCS.map((i) => {
                const r = 68 - i * 0.7;
                return (
                  <b
                    key={i}
                    className="cam__disc"
                    style={{ width: r * 2, height: r * 2, marginLeft: -r, marginTop: -r, transform: `translateZ(${i * 5}px)` }}
                  />
                );
              })}
              <b className="cam__glass" style={{ transform: 'translateZ(82px)' }} />
            </div>
          </Box>
          <Box w={96} h={36} d={64} cls="cam__silver" style={{ transform: 'translate3d(-20px,-108px,0)' }} />
          <Box w={52} h={30} d={14} cls="cam__flash" style={{ transform: 'translate3d(-96px,-79px,50px)' }} />
          <Box w={34} h={12} d={34} cls="cam__silver" style={{ transform: 'translate3d(90px,-96px,0)' }} />
          <Box w={22} h={8} d={22} cls="cam__btn" style={{ transform: 'translate3d(90px,-106px,0)' }} />
        </div>
      </div>
    </section>
  );
}
