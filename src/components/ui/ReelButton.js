'use client';

import { openReel } from '@/lib/ui';

export default function ReelButton({ className = '' }) {
  return (
    <button className={`reelbtn ${className}`} onClick={openReel} data-cursor="Play">
      <span className="reelbtn__icon" aria-hidden="true">▶</span>
      <span>Play reel</span>
    </button>
  );
}
