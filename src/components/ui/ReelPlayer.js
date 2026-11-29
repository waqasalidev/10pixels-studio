'use client';

import { useEffect, useRef, useState } from 'react';
import { getFrames, loadFrames, onFrameProgress } from '@/lib/frames';
import { STUDIO_FRAMES } from '@/lib/asset-manifest';
import { audio } from '@/lib/audio';

/** Fullscreen "Play reel": the studio film plays at 24 fps. Esc closes, Space pauses. */
export default function ReelPlayer() {
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [sound, setSound] = useState(false);
  const canvas = useRef(null);
  const bar = useRef(null);
  const count = useRef(null);
  const s = useRef({ i: 0, last: 0, frames: [], playing: true });
  const N = STUDIO_FRAMES.count;

  useEffect(() => {
    const show = () => { setOpen(true); setPlaying(true); };
    window.addEventListener('tp:reel', show);
    return () => window.removeEventListener('tp:reel', show);
  }, []);

  useEffect(() => {
    if (!open) return;
    window.__lenis?.stop();
    audio.whoosh(true);
    setSound(audio.enabled);
    const st = s.current;
    st.i = 0; st.last = 0; st.playing = true;
    const c = canvas.current;
    const g = c.getContext('2d', { alpha: false });
    let raf = 0;

    const isReady = (im) => Boolean(im && (im.naturalWidth || im.width));

    const draw = () => {
      let im = st.frames[st.i];
      if (!isReady(im)) {
        for (let offset = 1; offset < 30; offset++) {
          if (st.i - offset >= 0 && isReady(st.frames[st.i - offset])) {
            im = st.frames[st.i - offset];
            break;
          }
          if (st.i + offset < st.frames.length && isReady(st.frames[st.i + offset])) {
            im = st.frames[st.i + offset];
            break;
          }
        }
      }
      if (!isReady(im)) return;
      const iw = im.naturalWidth || im.width;
      const ih = im.naturalHeight || im.height;
      g.imageSmoothingEnabled = true;
      g.imageSmoothingQuality = 'high';
      const k = Math.max(c.width / iw, c.height / ih);
      const w = iw * k, h = ih * k;
      g.drawImage(im, (c.width - w) / 2, (c.height - h) / 2, w, h);
    };
    const ui = () => {
      bar.current.style.transform = `scaleX(${st.i / (N - 1)})`;
      count.current.textContent = `${String(st.i + 1).padStart(3, '0')} / ${N}`;
      audio.intensity(st.i / N);
    };
    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      c.width = Math.round(c.clientWidth * dpr);
      c.height = Math.round(c.clientHeight * dpr);
      draw();
    };
    size();
    window.addEventListener('resize', size);
    loadFrames();
    st.frames = getFrames();
    draw();
    const unsubProgress = onFrameProgress(() => {
      st.frames = getFrames();
    });

    const loop = (t) => {
      raf = requestAnimationFrame(loop);
      if (!st.frames.length || !st.playing) return;
      if (t - st.last > 1000 / 24) { st.last = t; st.i = (st.i + 1) % N; draw(); ui(); }
    };
    raf = requestAnimationFrame(loop);

    const key = (e) => {
      if (e.key === 'Escape') setOpen(false);
      if (e.key === ' ') { e.preventDefault(); st.playing = !st.playing; setPlaying(st.playing); }
    };
    window.addEventListener('keydown', key);
    return () => {
      cancelAnimationFrame(raf);
      unsubProgress();
      window.removeEventListener('resize', size);
      window.removeEventListener('keydown', key);
      if (document.documentElement.dataset.loading !== '1') window.__lenis?.start();
    };
  }, [open, N]);

  if (!open) return null;

  const scrub = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    s.current.i = Math.round(((e.clientX - r.left) / r.width) * (N - 1));
  };
  const toggleSound = async () => {
    if (audio.enabled) { audio.disable(); setSound(false); } else { await audio.enable(); setSound(true); }
  };

  return (
    <div className="reelplayer" role="dialog" aria-modal="true" aria-label="Studio reel">
      <canvas ref={canvas} className="reelplayer__canvas" />
      <div className="reelplayer__shade" />
      <button className="reelplayer__close label" onClick={() => setOpen(false)}>Close ✕</button>
      <div className="reelplayer__bar">
        <button className="reelplayer__btn" onClick={() => { s.current.playing = !s.current.playing; setPlaying(s.current.playing); }}>
          {playing ? 'Pause' : 'Play'}
        </button>
        <div className="reelplayer__track" onClick={scrub}><i ref={bar} /></div>
        <span ref={count} className="label">001 / {N}</span>
        <button className="reelplayer__btn" onClick={toggleSound}>{sound ? 'Mute' : 'Sound'}</button>
      </div>
    </div>
  );
}
