'use client';

import { useRef, useState } from 'react';

const DEFAULT_PRINTS = [
  { id: '01', title: 'Brand Identity', exif: 'Strategy · Logo', img: '/assets/work/window-light-portraits.jpg', x: 10, y: 14, r: -7 },
  { id: '02', title: 'Motion Design', exif: '2D · 3D Animation', img: '/frames/ezgif-frame-045.jpg', x: 34, y: 8, r: 4 },
  { id: '03', title: 'Film Production', exif: 'Commercial · Cinema', img: '/frames/ezgif-frame-130.jpg', x: 60, y: 16, r: -4 },
  { id: '04', title: 'Studio Shoot', exif: 'Product · Editorial', img: '/assets/work/chrome-and-glass.jpg', x: 20, y: 48, r: 6 },
  { id: '05', title: 'Digital Design', exif: 'Packaging · Social', img: '/assets/work/studio-fashion-editorial.jpg', x: 48, y: 46, r: -5 },
  { id: '06', title: 'Content & Edits', exif: 'Reels · Grade', img: '/assets/environments/hero-studio-backdrop.jpg', x: 72, y: 42, r: 7 },
];

export default function DarkroomTable({ prints }) {
  const initialPrints = prints && prints.length > 0
    ? prints.map((p, idx) => ({
        ...DEFAULT_PRINTS[idx % DEFAULT_PRINTS.length],
        id: String(idx + 1).padStart(2, '0'),
        title: p.title || DEFAULT_PRINTS[idx % DEFAULT_PRINTS.length].title,
        img: p.image || DEFAULT_PRINTS[idx % DEFAULT_PRINTS.length].img,
      }))
    : DEFAULT_PRINTS;

  const [cards, setCards] = useState(() =>
    initialPrints.map((p, idx) => ({ ...p, z: idx + 1 }))
  );
  const [light, setLight] = useState({ x: 50, y: 50 });
  const [activeId, setActiveId] = useState(null);
  const tableRef = useRef(null);
  const dragRef = useRef(null);
  const topZ = useRef(10);

  const arrange = (mode) => {
    setCards((prev) =>
      prev.map((c, idx) => {
        if (mode === 'grid') {
          const col = idx % 3;
          const row = Math.floor(idx / 3);
          return { ...c, x: 12 + col * 30, y: 10 + row * 44, r: 0 };
        }
        if (mode === 'fan') {
          return { ...c, x: 18 + idx * 9, y: 20 + Math.abs(idx - 2.5) * 5, r: (idx - 2.5) * 6 };
        }
        return {
          ...c,
          x: 8 + ((idx * 23) % 68),
          y: 8 + ((idx * 31) % 48),
          r: ((idx % 2 ? 1 : -1) * (4 + (idx * 3) % 8)),
        };
      })
    );
  };

  const onDown = (id, e) => {
    e.stopPropagation();
    const table = tableRef.current;
    if (!table) return;
    const rect = table.getBoundingClientRect();
    topZ.current += 1;
    const card = cards.find((c) => c.id === id);
    if (!card) return;
    setActiveId(id);
    setCards((prev) => prev.map((c) => (c.id === id ? { ...c, z: topZ.current } : c)));
    dragRef.current = {
      id,
      startX: e.clientX,
      startY: e.clientY,
      origX: card.x,
      origY: card.y,
      w: rect.width,
      h: rect.height,
    };
  };

  const onMove = (e) => {
    const table = tableRef.current;
    if (!table) return;
    const rect = table.getBoundingClientRect();
    setLight({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });

    const d = dragRef.current;
    if (!d) return;
    const dxPct = ((e.clientX - d.startX) / d.w) * 100;
    const dyPct = ((e.clientY - d.startY) / d.h) * 100;
    const tilt = Math.max(-14, Math.min(14, dxPct * 0.45));
    setCards((prev) =>
      prev.map((c) =>
        c.id === d.id
          ? {
              ...c,
              x: Math.max(0, Math.min(76, d.origX + dxPct)),
              y: Math.max(0, Math.min(58, d.origY + dyPct)),
              r: tilt,
            }
          : c
      )
    );
  };

  const onUp = () => {
    dragRef.current = null;
    setActiveId(null);
  };

  return (
    <section className="sp-darkroom">
      <div className="sp-lab__head">
        <h2 data-split="">Explore the studio desk.</h2>

        <div className="sp-view-toggle">
          <button type="button" className="sp-view-btn" onClick={() => arrange('scatter')}>
            Scatter
          </button>
          <button type="button" className="sp-view-btn" onClick={() => arrange('fan')}>
            Fan
          </button>
          <button type="button" className="sp-view-btn" onClick={() => arrange('grid')}>
            Grid
          </button>
        </div>
      </div>

      <div
        ref={tableRef}
        className="sp-table"
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerLeave={onUp}
        style={{ '--lx': `${light.x}%`, '--ly': `${light.y}%` }}
      >
        <div className="sp-table__glow" aria-hidden="true" />
        <div className="sp-table__grid" aria-hidden="true" />

        {cards.map((c) => (
          <div
            key={c.id}
            className={`sp-print${activeId === c.id ? ' is-dragging' : ''}`}
            style={{
              left: `${c.x}%`,
              top: `${c.y}%`,
              zIndex: c.z,
              transform: `rotate(${c.r.toFixed(1)}deg)${activeId === c.id ? ' scale(1.06)' : ''}`,
            }}
            onPointerDown={(e) => onDown(c.id, e)}
          >
            <div className="sp-print__img">
              <img src={c.img} alt={c.title} draggable={false} />
            </div>
            <div className="sp-print__meta">
              <strong>{c.title}</strong>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
