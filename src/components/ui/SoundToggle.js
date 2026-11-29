'use client';

import { useEffect, useState } from 'react';
import { audio } from '@/lib/audio';

/** Sound is off until the visitor opts in (browsers block audio before a gesture). */
export default function SoundToggle() {
  const [on, setOn] = useState(false);

  useEffect(() => {
    if (!audio.stored()) return;
    // they chose sound last time: resume on their first interaction
    const go = () => audio.enable().then(() => setOn(true));
    window.addEventListener('pointerdown', go, { once: true });
    return () => window.removeEventListener('pointerdown', go);
  }, []);

  const toggle = async () => {
    if (on) { audio.disable(); setOn(false); }
    else { await audio.enable(); setOn(true); audio.tick(990, 0.06); }
  };

  return (
    <button
      className={`sound${on ? ' is-on' : ''}`}
      onClick={toggle}
      aria-pressed={on}
      aria-label={on ? 'Sound on' : 'Sound off'}
      title={on ? 'Sound on' : 'Sound off'}
    >
      <span className="sound__bars" aria-hidden="true"><i /><i /><i /><i /></span>
    </button>
  );
}
