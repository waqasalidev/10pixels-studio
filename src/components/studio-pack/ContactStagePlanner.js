'use client';

import { useState } from 'react';

const SETUPS = [
  {
    id: 'portrait',
    label: 'Portrait & Editorial',
    stage: 'Stage 01 · Cyclorama',
    rig: '100MP · 150cm Octabox',
    crew: 'Photographer · Tech · Stylist',
    turnaround: '3 days graded',
    img: '/assets/work/window-light-portraits.jpg',
  },
  {
    id: 'product',
    label: 'Product & Still Life',
    stage: 'Stage 02 · Blackout Bay',
    rig: 'Macro · Strip Boxes · Scrims',
    crew: 'Photographer · Stylist · Retouch',
    turnaround: '4 days graded',
    img: '/assets/work/chrome-and-glass.jpg',
  },
  {
    id: 'campaign',
    label: 'Campaign',
    stage: 'Full Studio',
    rig: 'Profoto Strobes · Cinema Unit',
    crew: 'Full Production Crew',
    turnaround: '5 days campaign pack',
    img: '/assets/work/studio-fashion-editorial.jpg',
  },
  {
    id: 'hire',
    label: 'Stage Hire',
    stage: 'Cyclorama + Prep Suite',
    rig: 'Strobe Kit · Tether Cart',
    crew: 'Studio Manager',
    turnaround: 'Half or Full day',
    img: '/assets/environments/hero-studio-backdrop.jpg',
  },
];

const RATIOS = [
  { label: '4:5', aspect: '4 / 5' },
  { label: '16:9', aspect: '16 / 9' },
  { label: '1:1', aspect: '1 / 1' },
];

export default function ContactStagePlanner() {
  const [sel, setSel] = useState(SETUPS[0]);
  const [ratio, setRatio] = useState(RATIOS[1]);
  const [shutterFired, setShutterFired] = useState(false);

  const fireShutter = () => {
    setShutterFired(true);
    setTimeout(() => setShutterFired(false), 380);
  };

  return (
    <section>
      <div className="sp-lab__head">
        <h2 data-split="">Build your stage pass.</h2>

        <button type="button" className="sp-strobe-btn" onClick={fireShutter}>
          Release Shutter ◎
        </button>
      </div>

      <div className="sp-work-bar" style={{ marginTop: '24px' }}>
        <div className="sp-filters">
          {SETUPS.map((s) => (
            <button
              key={s.id}
              type="button"
              className={`sp-filter${sel.id === s.id ? ' is-on' : ''}`}
              onClick={() => setSel(s)}
            >
              <span>{s.label}</span>
            </button>
          ))}
        </div>

        <div className="sp-view-toggle">
          {RATIOS.map((r) => (
            <button
              key={r.label}
              type="button"
              className={`sp-view-btn${ratio.label === r.label ? ' is-on' : ''}`}
              onClick={() => setRatio(r)}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <div className="sp-pass-grid">
        <div className={`sp-pass-view${shutterFired ? ' is-shut' : ''}`} style={{ aspectRatio: ratio.aspect }}>
          <img src={sel.img} alt={sel.label} />
          <div className="sp-pass-shutter sp-pass-shutter--top" />
          <div className="sp-pass-shutter sp-pass-shutter--bot" />
          <span className="vf-corners" style={{ opacity: 1, transform: 'none' }} />
        </div>

        <div className="sp-blueprint" style={{ marginTop: 0 }}>
          <div className="sp-blueprint__item">
            <span>Stage</span>
            <strong>{sel.stage}</strong>
          </div>
          <div className="sp-blueprint__item">
            <span>Lighting</span>
            <strong>{sel.rig}</strong>
          </div>
          <div className="sp-blueprint__item">
            <span>Crew</span>
            <strong>{sel.crew}</strong>
          </div>
          <div className="sp-blueprint__item">
            <span>Delivery</span>
            <strong>{sel.turnaround}</strong>
          </div>
        </div>
      </div>
    </section>
  );
}
