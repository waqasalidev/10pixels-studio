'use client';

import { useState } from 'react';

const SETUPS = [
  {
    id: 'branding',
    label: 'Brand Identity & Strategy',
    stage: 'Discovery · Identity · Guidelines',
    rig: 'Logo · Typography · Brand Book',
    crew: 'Brand Strategist · Art Director',
    turnaround: '2 – 3 weeks launch-ready',
    img: '/assets/work/window-light-portraits.jpg',
  },
  {
    id: 'motion',
    label: 'Motion Design & Animation',
    stage: 'Storyboard · Styleframes · Motion',
    rig: '2D/3D Animation · Logo Reveal',
    crew: 'Motion Director · Animator',
    turnaround: '7 – 14 days final render',
    img: '/frames/ezgif-frame-045.jpg',
  },
  {
    id: 'film',
    label: 'Film & Video Production',
    stage: 'Treatment · Shoot · Post-Grade',
    rig: 'Brand Film · Commercial · Reels',
    crew: 'Director · DP · Production Crew',
    turnaround: '1 – 2 weeks master',
    img: '/frames/ezgif-frame-130.jpg',
  },
  {
    id: 'photo',
    label: 'Photography & Studio',
    stage: 'Moodboard · Shoot · Retouch',
    rig: 'Product · Editorial · E-commerce',
    crew: 'Photographer · Stylist · Retouch',
    turnaround: '5 – 7 days graded',
    img: '/assets/work/chrome-and-glass.jpg',
  },
  {
    id: 'digital',
    label: 'Digital & Graphic Design',
    stage: 'Concept · Layout · Export',
    rig: 'Packaging · Ad Creatives · Social',
    crew: 'Graphic Designer · Art Director',
    turnaround: '5 – 10 days source files',
    img: '/assets/work/studio-fashion-editorial.jpg',
  },
  {
    id: 'content',
    label: 'Content Creation & Editing',
    stage: 'Hook · Edit · Grade & Sound',
    rig: 'Reels · Short-form · UGC Edits',
    crew: 'Video Editor · Colorist',
    turnaround: '3 – 5 days multi-format',
    img: '/assets/environments/hero-studio-backdrop.jpg',
  },
];

const RATIOS = [
  { label: '4:5', aspect: '4 / 5' },
  { label: '16:9', aspect: '16 / 9' },
  { label: '1:1', aspect: '1 / 1' },
];

export default function ContactStagePlanner({ services = [], projects = [] }) {
  const setups = SETUPS.map((item, idx) => {
    const matchedService =
      services.find((s) => s.title?.toLowerCase().includes(item.id)) || services[idx];
    const matchedProject = projects[idx];
    return {
      ...item,
      img: matchedService?.image || matchedProject?.image || item.img,
    };
  });

  const [selIdx, setSelIdx] = useState(0);
  const sel = setups[selIdx] || setups[0];
  const [ratio, setRatio] = useState(RATIOS[1]);
  const [shutterFired, setShutterFired] = useState(false);

  const fireShutter = () => {
    setShutterFired(true);
    setTimeout(() => setShutterFired(false), 380);
  };

  return (
    <section>
      <div className="sp-lab__head">
        <h2 data-split="">Plan your project scope.</h2>

        <button type="button" className="sp-strobe-btn" onClick={fireShutter}>
          Preview Frame ◎
        </button>
      </div>

      <div className="sp-work-bar" style={{ marginTop: '24px' }}>
        <div className="sp-filters">
          {setups.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              className={`sp-filter${sel.id === s.id ? ' is-on' : ''}`}
              onClick={() => setSelIdx(idx)}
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
            <span>Workflow</span>
            <strong>{sel.stage}</strong>
          </div>
          <div className="sp-blueprint__item">
            <span>Deliverables</span>
            <strong>{sel.rig}</strong>
          </div>
          <div className="sp-blueprint__item">
            <span>Team</span>
            <strong>{sel.crew}</strong>
          </div>
          <div className="sp-blueprint__item">
            <span>Timeline</span>
            <strong>{sel.turnaround}</strong>
          </div>
        </div>
      </div>
    </section>
  );
}
