'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { createField, stepField, blastField } from '@/lib/pixelField';
import { blastPage } from '@/lib/pageBlast';
import { audio } from '@/lib/audio';
import { SITE } from '@/lib/content';
import { openBooking } from '@/lib/ui';

const LOGO = '/10pixels Favicon.png';
const WHITE = '#f3efe8';
const GOLD_FALLBACK = [217, 178, 124];
const BG = '#07070a';
const HOT = 0.35;

const LEVELS = [
  { dpr: 2, stride: 1 },
  { dpr: 1.5, stride: 2 },
  { dpr: 1, stride: 3 },
];

/**
 * Logo Blast v2 ("Hold to blast" with the 10PIXELS mark, Trionn-style hero):
 *  - Gold accent is sampled directly from the logo dot.
 *  - Cached resting bitmap + opaque canvas + quality ladder + 0% CPU when idle.
 *  - On release, both the logo pixels and visible page elements scatter and re-assemble.
 */
export default function LogoBlast({ className = '' }) {
  const wrap = useRef(null);
  const canvas = useRef(null);
  const pct = useRef(null);
  const flash = useRef(null);
  const count = useRef(null);
  const hud = useRef(null);
  const wordmark = useRef(null);

  useEffect(() => {
    const c = canvas.current;
    const g = c.getContext('2d', { alpha: false });
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const st = {
      w: 0, h: 0, cx: 0, cy: 0, size: 0, px: -9999, py: -9999, over: false,
      holding: false, charge: 0, shock: null, blasts: 0, last: 0, tick: 0, visible: true,
      dpr: 0, level: 0, lowRes: false, ema: 16, active: 0, lastDrop: 0, running: false, idle: 0,
      pctShown: -1, holdShown: false, wordShown: false, rect: null, rb: 0,
      gold: GOLD_FALLBACK, goldSampled: false, goldCss: '', goldRgb: '',
    };
    let field = null, img = null, raf = 0, alive = true, bmp = null, bmpDirty = true;

    const setWordShown = (show) => {
      if (st.wordShown === show) return;
      st.wordShown = show;
      wordmark.current?.classList.toggle('is-on', show);
    };

    const setGold = (rgb) => {
      st.gold = rgb;
      st.goldCss = `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
      st.goldRgb = `${rgb[0]},${rgb[1]},${rgb[2]}`;
      wrap.current?.style.setProperty('--lb-gold', st.goldCss);
      wrap.current?.style.setProperty('--lb-gold-rgb', st.goldRgb);
    };
    setGold(GOLD_FALLBACK);

    const baseDpr = () => {
      const dev = window.devicePixelRatio || 1;
      const byArea = Math.sqrt(4.2e6 / Math.max(1, st.w * st.h));
      return Math.max(1, Math.min(dev, LEVELS[st.level].dpr, byArea));
    };
    const wantDpr = () => (st.lowRes ? Math.max(1, Math.min(baseDpr(), 1.25)) : baseDpr());
    const applyDpr = (d) => {
      if (c.width && Math.abs(d - st.dpr) < 0.01) return;
      st.dpr = d;
      c.width = Math.round(st.w * d);
      c.height = Math.round(st.h * d);
      g.setTransform(d, 0, 0, d, 0, 0);
      bmpDirty = true;
    };

    const drawHome = (ctx) => {
      const f = field;
      for (let col = 0; col < 2; col++) {
        ctx.fillStyle = col ? st.goldCss : WHITE;
        ctx.beginPath();
        for (let i = 0; i < f.n; i++) {
          if (f.col[i] !== col) continue;
          const s = f.size[i] * 0.88;
          ctx.rect(f.hx[i] - s / 2, f.hy[i] - s / 2, s, s);
        }
        ctx.fill();
      }
    };
    const makeBmp = () => {
      if (!bmp) bmp = document.createElement('canvas');
      bmp.width = c.width;
      bmp.height = c.height;
      const b = bmp.getContext('2d', { alpha: false });
      b.setTransform(st.dpr, 0, 0, st.dpr, 0, 0);
      b.fillStyle = BG;
      b.fillRect(0, 0, st.w, st.h);
      drawHome(b);
      bmpDirty = false;
    };

    const build = () => {
      if (!img) return;
      st.w = c.clientWidth;
      st.h = c.clientHeight;
      if (!st.w || !st.h) return;
      st.rect = null;
      c.width = 0;
      applyDpr(baseDpr());

      const isMobile = st.w < 760;
      const size = isMobile
        ? Math.min(st.w * 0.56, st.h * 0.34, 280)
        : Math.min(st.w * 0.48, st.h * 0.48, 480);

      const S = Math.max(120, Math.round(Math.min(360, size)));
      const off = document.createElement('canvas');
      off.width = off.height = S;
      const og = off.getContext('2d', { willReadFrequently: true });
      og.drawImage(img, 0, 0, S, S);
      const data = og.getImageData(0, 0, S, S).data;

      if (!st.goldSampled) {
        let r = 0, gr = 0, b = 0, n = 0;
        for (let i = 0; i < data.length; i += 4) {
          if (data[i + 3] > 200 && data[i] - data[i + 2] > 40) {
            r += data[i];
            gr += data[i + 1];
            b += data[i + 2];
            n++;
          }
        }
        if (n > 20) setGold([Math.round(r / n), Math.round(gr / n), Math.round(b / n)]);
        st.goldSampled = true;
      }

      const TARGET = (st.w < 700 || (navigator.hardwareConcurrency || 8) <= 4) ? 4800 : 7000;
      let opaque = 0;
      for (let i = 3; i < data.length; i += 4) if (data[i] > 128) opaque++;
      const gap = Math.max(1, Math.round(Math.sqrt(opaque / TARGET)));
      const k = size / S;
      const ox = (st.w - size) / 2;
      const oy = (isMobile ? st.h * 0.40 : st.h * 0.43) - size / 2;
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
      if (wordmark.current) {
        wordmark.current.style.top = `${Math.round(st.cy + size * 0.54)}px`;
        wordmark.current.style.width = `${Math.round(size * 0.96)}px`;
      }
      bmpDirty = true;
      draw();
    };

    const drawSquares = (f, list, n) => {
      for (let col = 0; col < 2; col++) {
        g.fillStyle = col ? st.goldCss : WHITE;
        g.beginPath();
        for (let q = 0; q < n; q++) {
          const i = list ? list[q] : q;
          if (f.col[i] !== col || f.heat[i] >= HOT) continue;
          const s = f.size[i] * 0.88;
          g.rect(f.x[i] - s / 2, f.y[i] - s / 2, s, s);
        }
        g.fill();
      }
    };

    const drawLines = (f, list, n) => {
      const stride = Math.max(LEVELS[st.level].stride, f.tb >= 0 ? 2 : 1);
      g.strokeStyle = st.goldCss;
      g.lineCap = 'butt';
      g.lineWidth = (f.size[0] || 2) * 0.9 * (1 + 0.3 * (stride - 1));
      g.beginPath();
      for (let q = 0; q < n; q += 1) {
        const i = list ? list[q] : q;
        if (f.heat[i] < HOT || (stride > 1 && (i % stride))) continue;
        g.moveTo(f.x[i], f.y[i]);
        g.lineTo(f.x[i] - f.vx[i] * 0.035, f.y[i] - f.vy[i] * 0.035 + 0.01);
      }
      g.stroke();
    };

    const draw = () => {
      if (!field) return;
      const f = field;
      if (f.nMov > f.n * 0.3) {
        g.fillStyle = BG;
        g.fillRect(0, 0, st.w, st.h);
        drawSquares(f, null, f.n);
        drawLines(f, null, f.n);
      } else {
        if (bmpDirty) makeBmp();
        g.save();
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.drawImage(bmp, 0, 0);
        g.restore();
        if (f.nMov) {
          g.fillStyle = BG;
          g.beginPath();
          for (let q = 0; q < f.nMov; q++) {
            const i = f.mov[q], s = f.size[i] * 0.88 + 0.7;
            g.rect(f.hx[i] - s / 2, f.hy[i] - s / 2, s, s);
          }
          g.fill();
          drawSquares(f, f.mov, f.nMov);
          drawLines(f, f.mov, f.nMov);
        }
      }

      if (st.over) {
        const r = Math.max(70, st.size * 0.2) * 1.4;
        const gr = g.createRadialGradient(st.px, st.py, 0, st.px, st.py, r);
        gr.addColorStop(0, `rgba(${st.goldRgb},0.14)`);
        gr.addColorStop(1, `rgba(${st.goldRgb},0)`);
        g.fillStyle = gr;
        g.fillRect(st.px - r, st.py - r, r * 2, r * 2);
      }

      if (st.charge > 0.01) {
        const r = st.size * (0.45 + st.charge * 0.35);
        const gr = g.createRadialGradient(st.cx, st.cy, 0, st.cx, st.cy, r);
        gr.addColorStop(0, `rgba(${st.goldRgb},${0.22 * st.charge})`);
        gr.addColorStop(0.6, `rgba(${st.goldRgb},${0.08 * st.charge})`);
        gr.addColorStop(1, `rgba(${st.goldRgb},0)`);
        g.fillStyle = gr;
        g.fillRect(st.cx - r, st.cy - r, r * 2, r * 2);
      }

      if (st.shock) {
        const age = f.time - st.shock.t0;
        const r = age * 1500, max = Math.max(st.w, st.h);
        if (r > max) st.shock = null;
        else {
          g.lineWidth = 3 + (1 - r / max) * 10;
          g.strokeStyle = `rgba(${st.goldRgb},${1 - r / max})`;
          g.beginPath();
          g.arc(st.cx, st.cy, r, 0, Math.PI * 2);
          g.stroke();
        }
      }
    };

    const wake = () => {
      st.idle = 0;
      if (st.running || !field || reduced) return;
      st.running = true;
      st.last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const frame = (t) => {
      if (!alive) return;
      raf = requestAnimationFrame(frame);
      const raw = t - st.last;
      st.last = t;
      if (!field || !st.visible) return;
      const dt = Math.min(0.033, raw / 1000 || 0.016);

      if (st.holding) {
        st.charge = Math.min(1, st.charge + dt / 1.25);
        st.tick += dt;
        setWordShown(false);
        if (st.tick > 0.12) { st.tick = 0; audio.tick?.(260 + st.charge * 900, 0.03); }
      } else {
        st.charge = Math.max(0, st.charge - dt * 3);
      }

      const blasting = field.tb >= 0;
      if (blasting !== st.lowRes && blasting) {
        st.lowRes = true;
        applyDpr(wantDpr());
      }
      if (blasting && !st.holding && st.blasts > 0 && field.time - field.tb >= 1.05) {
        setWordShown(true);
      }

      stepField(field, dt, {
        cx: st.cx, cy: st.cy,
        px: st.over ? st.px : -9999, py: st.over ? st.py : -9999,
        radius: Math.max(70, st.size * 0.2), charge: st.charge,
      });
      draw();

      const p = st.holding ? Math.round(st.charge * 100) : -1;
      if (p !== st.pctShown && pct.current) {
        st.pctShown = p;
        pct.current.textContent = p < 0 ? '' : `${p}%`;
      }
      if (st.holding !== st.holdShown) {
        st.holdShown = st.holding;
        hud.current?.classList.toggle('is-hold', st.holding);
      }

      if (raw < 250) {
        st.ema = st.ema * 0.92 + raw * 0.08;
        st.active++;
        if (st.active > 40 && st.ema > 24 && t - st.lastDrop > 1500 && st.level < LEVELS.length - 1) {
          st.level++;
          st.lastDrop = t;
          st.ema = 16;
          applyDpr(wantDpr());
        }
      }

      const quiet = !st.holding && !st.over && st.charge < 0.001 && !blasting && !st.shock && field.nMov === 0;
      if (!quiet) { st.idle = 0; return; }
      if (++st.idle > 3) {
        if (st.lowRes) {
          st.lowRes = false;
          applyDpr(wantDpr());
          draw();
        }
        if (st.blasts > 0) setWordShown(true);
        cancelAnimationFrame(raf);
        st.running = false;
        st.active = 0;
      }
    };

    const fire = () => {
      if (!field || st.charge < 0.25) return;
      setWordShown(false);
      const power = 0.55 + st.charge * 0.95;
      blastField(field, st.cx, st.cy, power);
      st.shock = { t0: field.time };
      st.blasts += 1;
      if (count.current) count.current.textContent = String(st.blasts).padStart(2, '0');
      if (audio.blast) audio.blast(power); else audio.glass?.();
      flash.current?.animate([{ opacity: 0.5 }, { opacity: 0 }], { duration: 750, easing: 'ease-out' });
      const r = c.getBoundingClientRect();
      blastPage({ x: r.left + st.cx, y: r.top + st.cy, power, speed: 1500 });
    };

    const local = (e) => {
      const r = st.rect || (st.rect = c.getBoundingClientRect());
      st.px = e.clientX - r.left;
      st.py = e.clientY - r.top;
    };
    const move = (e) => { local(e); st.over = true; wake(); };
    const leave = () => { st.over = false; wake(); };
    const down = (e) => { local(e); st.over = true; st.holding = true; wake(); };
    const up = () => { if (st.holding) { st.holding = false; fire(); wake(); } };
    const kd = (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); st.holding = true; wake(); } };
    const ku = (e) => { if (e.key === ' ' || e.key === 'Enter') up(); };
    const scrolled = () => { st.rect = null; };

    const io = new IntersectionObserver(([e]) => {
      st.visible = e.isIntersecting;
      if (st.visible) wake();
    }, { rootMargin: '100px' });
    io.observe(wrap.current);
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(st.rb);
      st.rb = requestAnimationFrame(build);
    });
    ro.observe(wrap.current);

    const im = new Image();
    im.onload = () => {
      if (!alive) return;
      img = im;
      build();
      if (!reduced) {
        c.addEventListener('pointermove', move);
        c.addEventListener('pointerleave', leave);
        c.addEventListener('pointerdown', down);
        window.addEventListener('pointerup', up);
        window.addEventListener('pointercancel', up);
        window.addEventListener('scroll', scrolled, { passive: true });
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
      window.removeEventListener('scroll', scrolled);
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
        data-no-blast
        aria-label="Interactive 10PIXELS logo. Hold to blast it apart, touch the pixels to push them."
      />
      <div ref={flash} className="lb__flash" aria-hidden="true" />
      <div ref={wordmark} className="lb__wordmark" aria-hidden="true" data-no-blast>
        <svg viewBox="0 0 320 44" width="100%" height="auto" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* P */}
          <path d="M10 38V6H28C35.2 6 40 10.4 40 17C40 23.6 35.2 28 28 28H16V38H10ZM16 22.5H27.5C31.5 22.5 34 20.3 34 17C34 13.7 31.5 11.5 27.5 11.5H16V22.5Z" fill="currentColor" />
          {/* I */}
          <rect x="74" y="6" width="6.5" height="32" fill="currentColor" />
          {/* X */}
          <path d="M114 6H121.5L132 19.2L142.5 6H150L135.8 22L150.5 38H143L132 24.8L121 38H113.5L128.2 22L114 6Z" fill="currentColor" />
          {/* E (3 horizontal bars) */}
          <rect x="178" y="6" width="30" height="5.5" fill="currentColor" />
          <rect x="178" y="19.2" width="26" height="5.5" fill="currentColor" />
          <rect x="178" y="32.5" width="30" height="5.5" fill="currentColor" />
          {/* L */}
          <path d="M236 6H242.5V32.5H264V38H236V6Z" fill="currentColor" />
          {/* S */}
          <path d="M294 28.5C294.5 31.8 297.8 33.4 302.2 33.4C306.4 33.4 309.2 31.8 309.2 29.1C309.2 26.5 306.8 25.3 301.2 24.3C294.2 23 289.2 21 289.2 14.6C289.2 9.1 294.2 5.4 301.6 5.4C308.8 5.4 313.8 8.7 314.5 14.2H308.2C307.6 11.5 305.1 10.2 301.5 10.2C297.6 10.2 295.3 11.7 295.3 14.2C295.3 16.7 297.7 17.8 303.2 18.8C310.2 20.1 315.4 22.1 315.4 28.7C315.4 34.7 310.1 38.4 302.1 38.4C293.8 38.4 288.4 34.8 287.8 28.5H294Z" fill="currentColor" />
        </svg>
      </div>

      <div className="lb__top">
        <span className="lb__tag" data-blast>✦ Interactive Studio</span>
        <span className="lb__count label" data-blast>Blasts <b ref={count}>00</b></span>
      </div>

      <div className="lb__content">
        <div className="lb__copy">
          <h1 className="lb__title" data-blast>
            {SITE.headline.map((line, i) => (
              <span key={i} className="lb__line">{line}</span>
            ))}
          </h1>
          <p className="lb__sub" data-blast>{SITE.subline}</p>
        </div>

        <div className="lb__actions">
          <Link className="pill" href="/projects" data-blast>
            Explore work <span className="arrow-diag" aria-hidden="true">↗</span>
          </Link>
          <button type="button" className="pill pill--ghost" onClick={openBooking} data-blast>
            Book a shoot
          </button>
        </div>
      </div>

      <div ref={hud} className="lb__hud">
        <span className="lb__hold" data-blast>
          Hold to
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
            <path d="M13 2 4 14h6l-1 8 9-12h-6z" fill="currentColor" />
          </svg>
          blast <b ref={pct} className="lb__pct" />
        </span>
        <span className="t-hand lb__dare" data-blast>Dare to touch the pixels.</span>
      </div>
    </section>
  );
}
