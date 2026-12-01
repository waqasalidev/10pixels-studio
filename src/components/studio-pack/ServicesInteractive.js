'use client';

import { useState } from 'react';
import Link from 'next/link';

const LIGHT_MODES = [
  { id: 'gold', label: 'Gold 3800K', accent: '#d9b27c', tint: 'rgba(217, 178, 124, 0.24)' },
  { id: 'daylight', label: 'Daylight 5600K', accent: '#a8d1ff', tint: 'rgba(168, 209, 255, 0.22)' },
  { id: 'tungsten', label: 'Tungsten 3200K', accent: '#ff9b54', tint: 'rgba(255, 155, 84, 0.24)' },
  { id: 'noir', label: 'Noir', accent: '#c5bfb4', tint: 'rgba(18, 17, 16, 0.28)' },
];

export default function ServicesInteractive({ blocks }) {
  const [mode, setMode] = useState(LIGHT_MODES[0]);

  const movePill = (e) => {
    const pill = e.currentTarget.querySelector('.trionn-pill');
    if (!pill) return;
    const r = e.currentTarget.getBoundingClientRect();
    pill.style.transform = `translate3d(${e.clientX - r.left}px, ${e.clientY - r.top}px, 0) translate(-50%, -50%) scale(1)`;
  };

  const resetPill = (e) => {
    const pill = e.currentTarget.querySelector('.trionn-pill');
    if (!pill) return;
    pill.style.transform = 'translate(-50%, -50%) scale(0)';
  };

  return (
    <div style={{ '--ac': mode.accent, '--svc-tint': mode.tint }}>
      <div className="sp-light-bar">
        <div className="sp-light-bar__pills">
          {LIGHT_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              className={`sp-filter${mode.id === m.id ? ' is-on' : ''}`}
              onClick={() => setMode(m)}
            >
              <span>{m.label}</span>
            </button>
          ))}
        </div>
      </div>

      <section>
        <div className="trionn-list">
          {blocks.map((s, idx) => {
            const flip = idx % 2 === 1;
            return (
              <article key={s.title} className={`trionn-row trionn-row--auto${flip ? ' trionn-row--flip' : ''}`}>
                <Link
                  href="/contact"
                  className="trionn-media"
                  style={{ background: s.bg }}
                  onMouseMove={movePill}
                  onMouseLeave={resetPill}
                  data-cursor="Book"
                >
                  <img src={s.img} alt={s.title} />
                  <div className="svc__tint" />
                  <div className="ring" />
                  <span className="trionn-pill" aria-hidden="true">BOOK ↗</span>
                </Link>

                <div className="trionn-info">
                  <span className="trionn-meta">
                    {s.n || String(idx + 1).padStart(2, '0')}
                    {s.stage ? ` · ${s.stage}` : ''}
                    {` · ${mode.label}`}
                  </span>
                  <h2 className="trionn-title">{s.title}</h2>
                  {s.text ? <p className="trionn-desc">{s.text}</p> : null}
                  {s.items?.length > 0 && (
                    <ul className="trionn-deliverables">
                      {s.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  )}
                  <Link href="/contact" className="btn trionn-cta">
                    Book this service ↗
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
