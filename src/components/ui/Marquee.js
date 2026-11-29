import { SITE } from '@/lib/content';

export default function Marquee() {
  const row = [...SITE.ticker, ...SITE.ticker, ...SITE.ticker, ...SITE.ticker];
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee__track">
        {[0, 1].map((k) => (
          <span key={k}>{row.map((t, i) => <em key={i}>{t} <i>✦</i> </em>)}</span>
        ))}
      </div>
    </div>
  );
}
