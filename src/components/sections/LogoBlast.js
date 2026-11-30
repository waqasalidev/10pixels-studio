'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { createField, stepField, blastField } from '@/lib/pixelField';
import { audio } from '@/lib/audio';
import { SITE } from '@/lib/content';
import { openBooking } from '@/lib/ui';

const LOGO = '/10pixels Favicon.png';

/**
 * Trionn-inspired interactive homepage hero:
 *  - The 10PIXELS mark is built from thousands of responsive pixels.
 *  - TOUCH: pixels near the pointer are pushed away, stretch into lines and glow in --accent.
 *  - HOLD: the logo squeezes, trembles and charges (a ring fills). RELEASE: blasts apart and re-assembles.
 *  - Collective responsive hero typography & actions frame the interactive stage across desktop and mobile.
 */
export default function LogoBlast({ className = '' }) {
  const wrap = useRef(null);
  const canvas = useRef(null);
  const pct = useRef(null);
  const flash = useRef(null);
  const count = useRef(null);
  const hud = useRef(null);

  useEffect(() => {
    const c = canvas.current;
    const g = c.getContext('2d');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#e6321f';
    const COLORS = ['#f3efe8', '#d9b27c'];

    const st = {
      w: 0, h: 0, cx: 0, cy: 0, size: 0, px: -9999, py: -9999, over: false,
      holding: false, charge: 0, shock: null, blasts: 0, last: 0, tick: 0, visible: true,
    };
    let field = null, img = null, raf = 0, alive = true;

    const build = () => {
      if (!img) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      st.w = c.clientWidth; st.h = c.clientHeight;
      if (!st.w || !st.h) return;
      c.width = Math.round(st.w * dpr); c.height = Math.round(st.h * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);

      const isMobile = st.w < 760;
      const targetPixels = isMobile ? 3200 : 6500;
      const size = isMobile
        ? Math.min(st.w * 0.56, st.h * 0.34, 280)
        : Math.min(st.w * 0.48, st.h * 0.48, 480);

      const S = Math.max(110, Math.round(Math.min(340, size)));
      const off = document.createElement('canvas');
      off.width = off.height = S;
      const og = off.getContext('2d', { willReadFrequently: true });
      og.drawImage(img, 0, 0, S, S);
      const data = og.getImageData(0, 0, S, S).data;

      let opaque = 0;
      for (let i = 3; i < data.length; i += 4) if (data[i] > 128) opaque++;
      const gap = Math.max(1, Math.round(Math.sqrt(opaque / targetPixels)));
      const k = size / S;
      const ox = (st.w - size) / 2;
      const oy = (isMobile ? st.h * 0.42 : st.h * 0.44) - size / 2;
      const pts = [];
      for (let y = 0; y < S; y += gap) {
        for (let x = 0; x < S; x += gap) {
          const j = (y * S + x) * 4;
          if (data[j + 3] > 128) {
            pts.push({
              x: ox + (x + gap / 2) * k,
              y: oy + (y + gap / 2) * k,
              c: data[j] - data[j + 2] > 40 ? 1 : 0,
              s: gap * k,
            });
          }
        }
      }
      field = createField(pts);
      st.cx = st.w / 2;
      st.cy = oy + size / 2;
      st.size = size;
      draw();
    };

    const draw = () => {
      if (!field) return;
      g.clearRect(0, 0, st.w, st.h);
      const f = field;

      if (st.over) {
        const r = Math.max(60, st.size * 0.22);
        const gr = g.createRadialGradient(st.px, st.py, 0, st.px, st.py, r * 1.4);
        gr.addColorStop(0, 'rgba(230,50,31,0.18)');
        gr.addColorStop(1, 'rgba(230,50,31,0)');
        g.fillStyle = gr;
        g.fillRect(st.px - r * 1.4, st.py - r * 1.4, r * 2.8, r * 2.8);
      }

      for (let col = 0; col < 2; col++) {
        g.fillStyle = COLORS[col];
        for (let i = 0; i < f.n; i++) {
          if (f.col[i] !== col || f.heat[i] >= 0.35) continue;
          const s = f.size[i] * 0.88;
          g.fillRect(f.x[i] - s / 2, f.y[i] - s / 2, s, s);
        }
      }

      g.strokeStyle = accent;
      g.lineCap = 'butt';
      g.beginPath();
      for (let i = 0; i < f.n; i++) {
        if (f.heat[i] < 0.35) continue;
        const sz = f.size[i] * 0.9;
        const vx = f.vx[i] * 0.035, vy = f.vy[i] * 0.035;
        g.lineWidth = sz;
        g.moveTo(f.x[i], f.y[i]);
        g.lineTo(f.x[i] - vx, f.y[i] - vy + 0.01);
      }
      g.stroke();

      if (st.charge > 0.01) {
        const r = st.size * 0.62;
        g.lineWidth = 2;
        g.strokeStyle = 'rgba(243,239,232,0.18)';
        g.beginPath();
        g.arc(st.cx, st.cy, r, 0, Math.PI * 2);
        g.stroke();
        g.strokeStyle = accent;
        g.lineWidth = 3;
        g.beginPath();
        g.arc(st.cx, st.cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * st.charge);
        g.stroke();
      }

      if (st.shock) {
        const age = f.time - st.shock.t0;
        const r = age * 1500, max = Math.max(st.w, st.h);
        if (r > max) st.shock = null;
        else {
          g.lineWidth = 3 + (1 - r / max) * 10;
          g.strokeStyle = `rgba(230,50,31,${1 - r / max})`;
          g.beginPath();
          g.arc(st.cx, st.cy, r, 0, Math.PI * 2);
          g.stroke();
        }
      }
    };

    const frame = (t) => {
      raf = requestAnimationFrame(frame);
      if (!field || !st.visible) { st.last = t; return; }
      const dt = Math.min(0.033, (t - st.last) / 1000 || 0.016);
      st.last = t;

      if (st.holding) {
        st.charge = Math.min(1, st.charge + dt / 1.25);
        st.tick += dt;
        if (st.tick > 0.12) { st.tick = 0; audio.tick?.(260 + st.charge * 900, 0.03); }
      } else {
        st.charge = Math.max(0, st.charge - dt * 3);
      }

      stepField(field, dt, {
        cx: st.cx,
        cy: st.cy,
        px: st.over ? st.px : -9999,
        py: st.over ? st.py : -9999,
        radius: Math.max(60, st.size * 0.22),
        charge: st.charge,
      });
      draw();
      if (pct.current) pct.current.textContent = st.holding ? `${Math.round(st.charge * 100)}%` : '';
      hud.current?.classList.toggle('is-hold', st.holding);
    };

    const fire = () => {
      if (!field || st.charge < 0.25) return;
      const power = 0.55 + st.charge * 0.95;
      blastField(field, st.cx, st.cy, power);
      st.shock = { t0: field.time };
      st.blasts += 1;
      if (count.current) count.current.textContent = String(st.blasts).padStart(2, '0');
      if (audio.blast) audio.blast(power); else audio.glass?.();
      flash.current?.animate([{ opacity: 0.5 }, { opacity: 0 }], { duration: 750, easing: 'ease-out' });
    };

    const local = (e) => {
      const r = c.getBoundingClientRect();
      st.px = e.clientX - r.left;
      st.py = e.clientY - r.top;
    };
    const move = (e) => { local(e); st.over = true; };
    const leave = () => { st.over = false; };
    const down = (e) => { local(e); st.over = true; st.holding = true; };
    const up = () => { if (st.holding) { st.holding = false; fire(); } };
    const kd = (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); st.holding = true; } };
    const ku = (e) => { if (e.key === ' ' || e.key === 'Enter') up(); };

    const io = new IntersectionObserver(([e]) => { st.visible = e.isIntersecting; }, { rootMargin: '100px' });
    io.observe(wrap.current);
    const ro = new ResizeObserver(() => { cancelAnimationFrame(st.rb); st.rb = requestAnimationFrame(build); });
    ro.observe(wrap.current);

    const im = new Image();
    im.onload = () => {
      if (!alive) return;
      img = im;
      build();
      if (!reduced) {
        raf = requestAnimationFrame(frame);
        c.addEventListener('pointermove', move);
        c.addEventListener('pointerleave', leave);
        c.addEventListener('pointerdown', down);
        window.addEventListener('pointerup', up);
        window.addEventListener('pointercancel', up);
        c.addEventListener('keydown', kd);
        c.addEventListener('keyup', ku);
      }
    };
    im.src = encodeURI(LOGO);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      cancelAnimationFrame(st.rb);
      io.disconnect();
      ro.disconnect();
      c.removeEventListener('pointermove', move);
      c.removeEventListener('pointerleave', leave);
      c.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      c.removeEventListener('keydown', kd);
      c.removeEventListener('keyup', ku);
    };
  }, []);

  return (
    <section ref={wrap} id="top" className={`lb ${className}`}>
      <canvas
        ref={canvas}
        className="lb__canvas"
        tabIndex={0}
        data-cursor="Hold"
        aria-label="Interactive 10PIXELS logo. Hold to blast it apart, touch the pixels to push them."
      />
      <div ref={flash} className="lb__flash" aria-hidden="true" />

      <div className="lb__top">
        <span className="lb__tag">✦ Interactive Studio</span>
        <span className="lb__count label">Blasts <b ref={count}>00</b></span>
      </div>

      <div className="lb__content">
        <div className="lb__copy">
          <h1 className="lb__title">
            {SITE.headline.map((line, i) => (
              <span key={i} className="lb__line">{line}</span>
            ))}
          </h1>
          <p className="lb__sub">{SITE.subline}</p>
        </div>

        <div className="lb__actions">
          <Link className="pill" href="/projects">
            Explore work <span className="arrow-diag" aria-hidden="true">↗</span>
          </Link>
          <button type="button" className="pill pill--ghost" onClick={openBooking}>
            Book a shoot
          </button>
        </div>
      </div>

      <div ref={hud} className="lb__hud">
        <span className="lb__hold">
          Hold to
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
            <path d="M13 2 4 14h6l-1 8 9-12h-6z" fill="currentColor" />
          </svg>
          blast <b ref={pct} className="lb__pct" />
        </span>
        <span className="t-hand lb__dare">Dare to touch the pixels.</span>
      </div>
    </section>
  );
}
