'use client';

import { useState } from 'react';

const LIGHT_MODES = [
  { id: 'gold', label: 'Gold 3800K', accent: '#d9b27c', tint: 'rgba(217, 178, 124, 0.24)' },
  { id: 'daylight', label: 'Daylight 5600K', accent: '#a8d1ff', tint: 'rgba(168, 209, 255, 0.22)' },
  { id: 'tungsten', label: 'Tungsten 3200K', accent: '#ff9b54', tint: 'rgba(255, 155, 84, 0.24)' },
  { id: 'noir', label: 'Noir', accent: '#f3efe8', tint: 'rgba(243, 239, 232, 0.16)' },
];

export default function ServicesInteractive({ blocks }) {
  const [mode, setMode] = useState(LIGHT_MODES[0]);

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

      {blocks.map((s) => (
        <div key={s.title} className="svc">
          <div>
            <h2 data-split="">{s.title}</h2>
            <ul>
              {s.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div className="img" style={{ background: s.bg }}>
            <img src={s.img} alt={s.title} />
            <div className="svc__tint" />
            <div className="ring" />
          </div>
        </div>
      ))}
    </div>
  );
}
