'use client';

import { useRef, useState } from 'react';

const DEFAULT_SHOTS = [
  { id: 'portrait', title: 'Window Light', img: '/assets/work/window-light-portraits.jpg', pos: '50% 25%' },
  { id: 'fashion', title: 'Editorial', img: '/assets/work/studio-fashion-editorial.jpg', pos: '50% 20%' },
  { id: 'chrome', title: 'Chrome & Glass', img: '/assets/work/chrome-and-glass.jpg', pos: '50% 50%' },
];

export default function RawVsFinalStage({ shots }) {
  const items = shots && shots.length > 0 ? shots : DEFAULT_SHOTS;
  const [shot, setShot] = useState(items[0]);
  const [mode, setMode] = useState('flash');
  const [wipe, setWipe] = useState(52);
  const [flashing, setFlashing] = useState(false);
  const [spot, setSpot] = useState({ x: 50, y: 42 });
  const stageRef = useRef(null);
  const dragging = useRef(false);

  const triggerStrobe = () => {
    setFlashing(true);
    setTimeout(() => setFlashing(false), 580);
  };

  const updatePointer = (clientX, clientY) => {
    const el = stageRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((clientX - r.left) / r.width) * 100));
    const y = Math.max(0, Math.min(100, ((clientY - r.top) / r.height) * 100));
    setSpot({ x, y });
    if (mode === 'compare' && dragging.current) {
      setWipe(x);
    }
  };

  return (
    <section className="sp-lab">
      <div className="sp-lab__head">
        <h2 data-split="">Light shapes the frame.</h2>

        <div className="sp-lab__controls">
          <div className="sp-view-toggle" role="tablist" aria-label="Interactive mode">
            <button
              type="button"
              className={`sp-view-btn${mode === 'flash' ? ' is-on' : ''}`}
              onClick={() => setMode('flash')}
            >
              Strobe
            </button>
            <button
              type="button"
              className={`sp-view-btn${mode === 'compare' ? ' is-on' : ''}`}
              onClick={() => setMode('compare')}
            >
              RAW vs Grade
            </button>
          </div>
          {mode === 'flash' && (
            <button type="button" className="sp-strobe-btn" onClick={triggerStrobe}>
              Flash ⚡
            </button>
          )}
        </div>
      </div>

      <div
        ref={stageRef}
        className={`sp-stage${flashing ? ' is-flashing' : ''}`}
        onPointerMove={(e) => updatePointer(e.clientX, e.clientY)}
        onPointerDown={(e) => {
          dragging.current = true;
          updatePointer(e.clientX, e.clientY);
          if (mode === 'flash') triggerStrobe();
        }}
        onPointerUp={() => { dragging.current = false; }}
        onPointerLeave={() => { dragging.current = false; }}
        style={{ '--sx': `${spot.x}%`, '--sy': `${spot.y}%` }}
      >
        <img
          src={shot.img}
          alt={shot.title}
          className="sp-stage__img"
          style={{ objectPosition: shot.pos }}
          draggable={false}
        />

        {mode === 'flash' ? (
          <>
            <div className="sp-stage__blackout" />
            <div className="sp-stage__reticle" style={{ left: `${spot.x}%`, top: `${spot.y}%` }} />
            <div className="sp-stage__flash-layer" />
          </>
        ) : (
          <>
            <div className="sp-stage__raw" style={{ clipPath: `inset(0 ${100 - wipe}% 0 0)` }}>
              <img
                src={shot.img}
                alt={`${shot.title} RAW`}
                style={{ objectPosition: shot.pos }}
                draggable={false}
              />
              <span className="sp-stage__tag sp-stage__tag--left">RAW</span>
            </div>
            <span className="sp-stage__tag sp-stage__tag--right">GRADE</span>
            <div className="sp-stage__divider" style={{ left: `${wipe}%` }}>
              <i>↔</i>
            </div>
          </>
        )}
      </div>

      <div className="sp-lab__shots">
        {items.map((s) => (
          <button
            key={s.id}
            type="button"
            className={`sp-filter${shot.id === s.id ? ' is-on' : ''}`}
            onClick={() => setShot(s)}
          >
            <span>{s.title}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
