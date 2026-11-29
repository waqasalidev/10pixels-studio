'use client';

import { useEffect, useRef, useState } from 'react';
import { audio } from '@/lib/audio';

const SPEEDS = ['1/500', '1/250', '1/125', '1/60', '1/30', '1/15', '1/8'];

const SUBJECTS = [
  { id: 'portrait', label: 'Window Portrait', src: '/assets/work/window-light-portraits.jpg' },
  { id: 'fashion', label: 'Fashion Editorial', src: '/assets/work/studio-fashion-editorial.jpg' },
  { id: 'chrome', label: 'Chrome & Glass', src: '/assets/work/chrome-and-glass.jpg' },
  { id: 'nature', label: 'Earth Nature', src: '/robot-frames/ezgif-frame-120.jpg' },
  { id: 'space', label: 'Orbital Space', src: '/robot-frames/ezgif-frame-005.jpg' },
  { id: 'camera', label: 'Live Camera', isCamera: true },
];

const LOOKS = [
  { id: 'color', label: 'Color' },
  { id: 'mono', label: 'Mono' },
  { id: 'warm', label: 'Warm' },
];

/**
 * "Hold to expose": pick a subject and film look, press and hold the frame to pull it into focus
 * and raise the exposure, then let go to capture the shot onto the contact sheet.
 */
export default function Shutter() {
  const frame = useRef(null);
  const flash = useRef(null);
  const read = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [subjectIdx, setSubjectIdx] = useState(0);
  const [look, setLook] = useState('color');
  const [captures, setCaptures] = useState([]);
  const [camStatus, setCamStatus] = useState('');
  const subjectRef = useRef(SUBJECTS[0]);
  const lookRef = useRef('color');
  subjectRef.current = SUBJECTS[subjectIdx];
  lookRef.current = look;

  const isLiveCamera = Boolean(SUBJECTS[subjectIdx]?.isCamera);

  useEffect(() => {
    if (!isLiveCamera) {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      setCamStatus('');
      return;
    }

    let cancelled = false;
    setCamStatus('Starting live camera...');
    if (!navigator.mediaDevices?.getUserMedia) {
      setCamStatus('Camera not supported in this browser.');
      return;
    }

    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false })
      .then((stream) => {
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
        setCamStatus('');
      })
      .catch(() => {
        if (!cancelled) setCamStatus('Camera permission denied or unavailable.');
      });

    return () => {
      cancelled = true;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, [isLiveCamera]);

  useEffect(() => {
    const el = frame.current;
    let holding = false, p = 0, raf = 0, prev = 0, tickAt = 0;

    const getSettings = (val) => {
      const sp = SPEEDS[Math.min(SPEEDS.length - 1, Math.floor(val * SPEEDS.length))];
      const iso = Math.round((100 + val * 3100) / 100) * 100;
      return { sp, iso };
    };

    let lastRead = '';
    const paint = () => {
      el.style.setProperty('--exp', p.toFixed(3));
      const { sp, iso } = getSettings(p);
      const nextRead = `f/2.8   ${sp}   ISO ${iso}`;
      if (nextRead !== lastRead && read.current) {
        lastRead = nextRead;
        read.current.textContent = nextRead;
      }
    };
    const loop = (t) => {
      const dt = Math.min(0.05, (t - prev) / 1000 || 0.016); prev = t;
      if (holding) {
        p = Math.min(1, p + dt / 1.5);
        if (t - tickAt > 130) { tickAt = t; audio.tick(300 + p * 900, 0.03); }
      } else if (p > 0) {
        p = Math.max(0, p - dt * 2.5);
      }
      paint();
      if (holding || p > 0) {
        raf = requestAnimationFrame(loop);
      } else {
        raf = 0;
      }
    };
    const startLoop = () => {
      if (!raf) {
        prev = performance.now();
        raf = requestAnimationFrame(loop);
      }
    };
    paint();

    const down = () => { holding = true; el.classList.add('is-hold'); startLoop(); };
    const up = () => {
      if (!holding) return;
      holding = false; el.classList.remove('is-hold');
      if (p > 0.12) {
        audio.shutter();
        flash.current.animate([{ opacity: 0.95 }, { opacity: 0 }], { duration: 650, easing: 'ease-out' });
        const { sp, iso } = getSettings(p);
        const curSub = subjectRef.current;
        const curLook = lookRef.current;
        let shotSrc = curSub.src;
        if (curSub.isCamera && videoRef.current && videoRef.current.readyState >= 2) {
          const v = videoRef.current;
          const snap = document.createElement('canvas');
          snap.width = v.videoWidth || 1280;
          snap.height = v.videoHeight || 720;
          snap.getContext('2d').drawImage(v, 0, 0, snap.width, snap.height);
          shotSrc = snap.toDataURL('image/jpeg', 0.9);
        }
        if (shotSrc) {
          setCaptures((prevList) => [
            {
              id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              subject: curSub.label,
              src: shotSrc,
              look: curLook,
              ev: `+${(p * 3).toFixed(1)} EV`,
              sp,
              iso,
            },
            ...prevList.slice(0, 7),
          ]);
        }
      }
    };
    const kd = (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); down(); } };
    const ku = (e) => { if (e.key === ' ' || e.key === 'Enter') up(); };

    el.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    el.addEventListener('keydown', kd);
    el.addEventListener('keyup', ku);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      el.removeEventListener('keydown', kd);
      el.removeEventListener('keyup', ku);
    };
  }, []);

  const currentSubject = SUBJECTS[subjectIdx];
  const lastShot = captures[0] || null;

  return (
    <section className="shutter">
      <div className="shutter__copy">
        <span className="label">Try the shutter</span>
        <h2 className="h2">Hold to <span className="t-slant">expose</span>.</h2>
        <p className="shutter__hint">
          Pick a subject and film look, press and hold the frame to raise the exposure, and let go to capture it on your roll.
        </p>

        <div className="shutter__controls">
          <div className="shutter__chips" role="group" aria-label="Select subject">
            {SUBJECTS.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                className={`chip chip--text${subjectIdx === idx ? ' is-on' : ''}`}
                onClick={() => { setSubjectIdx(idx); audio.tick(760, 0.03); }}
              >
                {s.label}
              </button>
            ))}
          </div>
          <div className="seg">
            {LOOKS.map((l) => (
              <button
                key={l.id}
                type="button"
                className={look === l.id ? 'is-on' : ''}
                onClick={() => { setLook(l.id); audio.tick(920, 0.025); }}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>

        <span className="t-hand shutter__hand">dare you to press ↘</span>
        <div className="shutter__stats">
          <span className="label">Frames taken</span>
          <b>{String(captures.length).padStart(2, '0')}</b>
          {lastShot && <span className="label">Last: {lastShot.subject} · {lastShot.ev}</span>}
          {captures.length > 0 && (
            <button type="button" className="label shutter__clear" onClick={() => setCaptures([])}>
              Clear roll
            </button>
          )}
        </div>
      </div>

      <div className="shutter__stage">
        <div ref={frame} className={`shutter__frame is-look-${look}`} tabIndex={0} role="button" aria-label="Hold to expose" data-cursor="Hold">
          {currentSubject.isCamera ? (
            <>
              <video ref={videoRef} autoPlay playsInline muted />
              {camStatus && <div className="shutter__cam-msg">{camStatus}</div>}
            </>
          ) : (
            <img src={currentSubject.src} alt={currentSubject.label} draggable={false} />
          )}
          <div className="shutter__veil" aria-hidden="true" />
          <div className="shutter__vf" aria-hidden="true">
            <i className="c tl" /><i className="c tr" /><i className="c bl" /><i className="c br" />
            <span className="focus" />
            <span ref={read} className="label shutter__read">f/2.8   1/500   ISO 100</span>
          </div>
          <div ref={flash} className="shutter__flash" aria-hidden="true" />
        </div>

        {captures.length > 0 && (
          <div className="shutter__roll" aria-label="Captured contact sheet">
            {captures.map((shot) => (
              <div key={shot.id} className="shutter__shot">
                <div className={`shutter__shot-img is-look-${shot.look}`}>
                  <img src={shot.src} alt={shot.subject} />
                </div>
                <span className="label">{shot.subject}</span>
                <span className="label shutter__shot-meta">{shot.sp} · ISO {shot.iso} · {shot.ev}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
