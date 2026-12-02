'use client';

import { useEffect, useState } from 'react';

export default function AboutContactSheet({ gallery }) {
  const [openIdx, setOpenIdx] = useState(null);

  useEffect(() => {
    if (openIdx === null) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setOpenIdx(null);
      if (e.key === 'ArrowRight') setOpenIdx((i) => (i + 1) % gallery.length);
      if (e.key === 'ArrowLeft') setOpenIdx((i) => (i - 1 + gallery.length) % gallery.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openIdx, gallery.length]);

  const current = openIdx !== null ? gallery[openIdx] : null;

  return (
    <section className="hs">
      <div className="hs-pin">
        <h2 data-split="">Inside the studio.</h2>
        <div className="hs-track">
          {gallery.map((g, idx) => (
            <button
              key={g.label}
              type="button"
              className="tile tile--btn"
              style={{ background: 'linear-gradient(135deg,#241c14,#0b0a0e)' }}
              onClick={() => setOpenIdx(idx)}
            >
              <img src={g.img} alt={g.label} />
              <span className="tile__frame">0{idx + 1}A</span>
              <span>{g.label}</span>
            </button>
          ))}
        </div>
      </div>

      {current && (
        <div className="sp-loupe" role="dialog" aria-modal="true" onClick={() => setOpenIdx(null)}>
          <div className="sp-loupe__box" onClick={(e) => e.stopPropagation()}>
            <div className="sp-loupe__top">
              <span>{current.label}</span>
              <button type="button" onClick={() => setOpenIdx(null)}>✕</button>
            </div>
            <div className="sp-loupe__img">
              <img src={current.img} alt={current.label} />
            </div>
            <div className="sp-loupe__foot">
              <span />
              <div className="sp-loupe__nav">
                <button type="button" onClick={() => setOpenIdx((openIdx - 1 + gallery.length) % gallery.length)}>←</button>
                <button type="button" onClick={() => setOpenIdx((openIdx + 1) % gallery.length)}>→</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
