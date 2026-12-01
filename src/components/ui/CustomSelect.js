'use client';

import { useEffect, useRef, useState } from 'react';
import { audio } from '@/lib/audio';

/**
 * Custom styled dropdown matching the studio's underlined field aesthetic.
 */
export default function CustomSelect({ label, value, placeholder, options, onChange, error }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e) => {
      if (wrap.current && !wrap.current.contains(e.target)) setOpen(false);
    };
    const onEsc = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('pointerdown', onDoc);
    window.addEventListener('keydown', onEsc);
    return () => {
      window.removeEventListener('pointerdown', onDoc);
      window.removeEventListener('keydown', onEsc);
    };
  }, [open]);

  return (
    <div ref={wrap} className="field">
      <span className="label">{label}</span>
      <div className={`cselect${open ? ' is-open' : ''}`}>
        <button
          type="button"
          className={`cselect__btn${value ? ' has-val' : ''}`}
          aria-expanded={open}
          aria-haspopup="listbox"
          onClick={() => {
            setOpen((o) => !o);
            audio.tick(820, 0.025);
          }}
        >
          <span>{value || placeholder}</span>
          <span className="cselect__chev" aria-hidden="true">▾</span>
        </button>
        {open && (
          <ul className="cselect__menu" role="listbox" data-lenis-prevent>
            {options.map((opt) => (
              <li key={opt}>
                <button
                  type="button"
                  role="option"
                  aria-selected={value === opt}
                  className={`cselect__opt${value === opt ? ' is-on' : ''}`}
                  onClick={() => {
                    onChange(opt);
                    setOpen(false);
                    audio.tick(980, 0.03);
                  }}
                >
                  <span>{opt}</span>
                  {value === opt && <span aria-hidden="true">✓</span>}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {error && <em>{error}</em>}
    </div>
  );
}
