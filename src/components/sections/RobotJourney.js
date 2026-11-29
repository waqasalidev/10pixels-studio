'use client';

import dynamic from 'next/dynamic';
import { Component, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const RobotScene = dynamic(() => import('@/components/experience/RobotScene'), { ssr: false });

class Guard extends Component {
  state = { bad: false };
  static getDerivedStateFromError() { return { bad: true }; }
  render() { return this.state.bad ? null : this.props.children; }
}

const TOTAL_ROBOT_FRAMES = 299;
const robotFrameSrc = (i) => `/robot-frames/ezgif-frame-${String(i).padStart(3, '0')}.jpg`;

function isReady(im) {
  return Boolean(im && (im.naturalWidth || im.width));
}

function drawCover(ctx, img, w, h) {
  if (!isReady(img)) return;
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  const ir = iw / ih;
  const cr = w / h;
  let dw = w, dh = h, dx = 0, dy = 0;
  if (ir > cr) {
    dw = h * ir;
    dx = (w - dw) * 0.5;
  } else {
    dh = w / ir;
    dy = (h - dh) * 0.5;
  }
  ctx.drawImage(img, dx, dy, dw, dh);
}

/**
 * Scroll-driven robot journey:
 * 1. Plays the 299-frame space-to-studio flight behind the 3D robot.
 * 2. Robot dives from orbit, smashes through the studio window glass, and greets the visitor.
 */
export default function RobotJourney() {
  const section = useRef(null);
  const pin = useRef(null);
  const frameCanvas = useRef(null);
  const progress = useRef(0);
  const hello = useRef(null);
  const [active, setActive] = useState(false);
  const activeRef = useRef(false);
  const setSceneActive = (next) => {
    if (activeRef.current === next) return;
    activeRef.current = next;
    setActive(next);
  };
  const [mount, setMount] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setReduced(rm);
    if (rm) { hello.current?.classList.add('is-on'); return; }

    const imgs = new Array(TOTAL_ROBOT_FRAMES);
    let cancelled = false;
    let lastDrawn = -1;
    let raf = 0;
    const canvasEl = frameCanvas.current;
    const ctx = canvasEl ? canvasEl.getContext('2d', { alpha: false }) : null;
    if (ctx) {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'low';
    }

    const renderFrame = (p, force = false) => {
      if (!canvasEl || !ctx) return;
      const idx = Math.min(TOTAL_ROBOT_FRAMES - 1, Math.max(0, Math.round(p * (TOTAL_ROBOT_FRAMES - 1))));
      if (!force && idx === lastDrawn) return;
      let target = imgs[idx];
      if (!isReady(target)) {
        for (let offset = 1; offset < 25; offset++) {
          if (idx - offset >= 0 && isReady(imgs[idx - offset])) {
            target = imgs[idx - offset];
            break;
          }
          if (idx + offset < TOTAL_ROBOT_FRAMES && isReady(imgs[idx + offset])) {
            target = imgs[idx + offset];
            break;
          }
        }
      }
      if (isReady(target)) {
        drawCover(ctx, target, canvasEl.width, canvasEl.height);
        lastDrawn = idx;
      }
    };

    const scheduleDraw = (force = false) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        renderFrame(progress.current, force);
      });
    };

    const resizeCanvas = () => {
      if (!canvasEl) return;
      const scale = Math.min(1, 800 / Math.max(1, window.innerWidth));
      canvasEl.width = Math.round(window.innerWidth * scale);
      canvasEl.height = Math.round(window.innerHeight * scale);
      renderFrame(progress.current, true);
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Load every 2nd frame in 3 coarse-to-fine passes (~150 frames total = ~4MB) and pause when scrolled past
    const order = [];
    const seen = new Set();
    for (const step of [12, 4, 2]) {
      for (let i = 0; i < TOTAL_ROBOT_FRAMES; i += step) {
        if (!seen.has(i)) {
          seen.add(i);
          order.push(i);
        }
      }
    }

    let next = 0;
    let inFlight = 0;
    let downloading = true;
    const CONCURRENCY = 3;
    const pump = () => {
      if (cancelled || !downloading) return;
      while (inFlight < CONCURRENCY && next < order.length) {
        inFlight += 1;
        loadAt(order[next++]);
      }
    };
    const loadAt = (idx, attempt = 0) => {
      if (cancelled) { inFlight = Math.max(0, inFlight - 1); return; }
      const im = new Image();
      im.decoding = 'async';
      im.onload = () => {
        inFlight = Math.max(0, inFlight - 1);
        if (cancelled) return;
        const finishLoad = (decoded) => {
          if (cancelled) return;
          imgs[idx] = decoded;
          const curIdx = Math.round(progress.current * (TOTAL_ROBOT_FRAMES - 1));
          if (idx === 0 || Math.abs(idx - curIdx) <= 2 || lastDrawn === -1) {
            scheduleDraw(true);
          }
          pump();
        };
        if (typeof createImageBitmap === 'function') {
          createImageBitmap(im).then(finishLoad).catch(() => finishLoad(im));
        } else {
          finishLoad(im);
        }
      };
      im.onerror = () => {
        inFlight = Math.max(0, inFlight - 1);
        if (cancelled) return;
        if (attempt < 2) {
          setTimeout(() => {
            if (!cancelled && downloading) {
              inFlight += 1;
              loadAt(idx, attempt + 1);
            }
          }, 600);
        } else {
          pump();
        }
      };
      im.src = robotFrameSrc(idx + 1);
    };
    inFlight = 1;
    loadAt(order[next++]);
    const bulkTimer = setTimeout(() => {
      if (!cancelled) pump();
    }, 450);

    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setMount(true); io.disconnect(); }
    }, { rootMargin: '600px 0px' });
    io.observe(section.current);

    const live = ScrollTrigger.create({
      trigger: section.current, start: 'top bottom', end: 'bottom 15%',
      onToggle: (self) => {
        const isNow = self.isActive && progress.current < 0.99;
        downloading = isNow;
        setSceneActive(isNow);
        if (isNow) pump();
      },
    });
    // Ensure RobotScene renders immediately on initial page load at top
    setSceneActive(true);
    const st = ScrollTrigger.create({
      trigger: section.current, start: 'top top', end: 'bottom bottom',
      onUpdate: ({ progress: p }) => {
        progress.current = p;
        scheduleDraw();
        setSceneActive(p < 0.99);
        if (hello.current) hello.current.classList.toggle('is-on', p > 0.84 && p < 0.96);
        if (pin.current) {
          const fadeOut = Math.min(1, Math.max(0, (p - 0.93) / 0.07));
          pin.current.style.opacity = String(1 - fadeOut);
          pin.current.style.pointerEvents = fadeOut > 0.95 ? 'none' : 'auto';
        }
      },
    });
    return () => {
      cancelled = true;
      clearTimeout(bulkTimer);
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('resize', resizeCanvas);
      io.disconnect();
      live.kill();
      st.kill();
    };
  }, []);

  return (
    <section ref={section} className="rj" aria-label="A robot dives from space to Earth, breaks through the studio window, and says hello">
      <div ref={pin} className="rj__pin">
        <canvas ref={frameCanvas} className="rj__frames" aria-hidden="true" />
        {mount && !reduced && (
          <Guard><RobotScene progress={progress} active={active} /></Guard>
        )}
        <div className="rj__shade" />

        <div ref={hello} className="rj__hello">
          <span className="rj__word">Hello!</span>
          <span className="rj__sub">
            Welcome to{' '}
            <img
              src="/10pixels logo.png"
              alt="10Pixels"
              className="rj__logo"
            />{' '}
            Studio.
          </span>
        </div>
      </div>
    </section>
  );
}
