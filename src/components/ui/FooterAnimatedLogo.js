'use client';

import { useState } from 'react';

/**
 * Giant footer 10PIXELS logo that replays the sequential
 * 1 -> 0 -> PIXELS typing animation on hover.
 */
export default function FooterAnimatedLogo() {
  const [playKey, setPlayKey] = useState(0);

  return (
    <div
      className="studio-footer__giant"
      aria-hidden="true"
      onMouseEnter={() => setPlayKey((k) => k + 1)}
    >
      {playKey === 0 ? (
        <div className="studio-footer__giant-wrap">
          <img src="/10pixels logo.png" alt="" className="studio-footer__giant-img is-static" />
        </div>
      ) : (
        <div key={playKey} className="studio-footer__giant-wrap is-in">
          <img src="/10pixels logo.png" alt="" className="studio-footer__giant-img studio-footer__giant-img--one" />
          <img src="/10pixels logo.png" alt="" className="studio-footer__giant-img studio-footer__giant-img--zero" />
          <img src="/10pixels logo.png" alt="" className="studio-footer__giant-img studio-footer__giant-img--pixels" />
        </div>
      )}
    </div>
  );
}
