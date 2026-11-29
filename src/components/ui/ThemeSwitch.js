'use client';

import { useEffect, useState } from 'react';

const KEY = 'tp-theme';
const resolve = (t) =>
  t === 'system' ? (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark') : t;

export default function ThemeSwitch() {
  const [t, setT] = useState('dark');

  useEffect(() => {
    try { setT(localStorage.getItem(KEY) || 'dark'); } catch {}
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = resolve(t);
    try { localStorage.setItem(KEY, t); } catch {}
    if (t !== 'system') return;
    const mq = matchMedia('(prefers-color-scheme: light)');
    const f = () => (document.documentElement.dataset.theme = resolve('system'));
    mq.addEventListener('change', f);
    return () => mq.removeEventListener('change', f);
  }, [t]);

  return (
    <div className="theme" role="group" aria-label="Theme">
      <span className="label">Theme</span>
      {['system', 'light', 'dark'].map((o) => (
        <button key={o} className={`theme__opt${t === o ? ' is-on' : ''}`} onClick={() => setT(o)}>
          {o}
        </button>
      ))}
    </div>
  );
}
