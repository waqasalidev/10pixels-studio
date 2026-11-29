import Link from 'next/link';
import Faq from '@/components/sections/Faq';
import { SERVICES, PROCESS } from '@/lib/content';

export const metadata = { title: 'Services — 10PIXELS' };

const SERVICE_IMAGES = [
  '/assets/work/window-light-portraits.jpg',
  '/assets/work/chrome-and-glass.jpg',
  '/assets/work/studio-fashion-editorial.jpg',
  '/frames/ezgif-frame-110.jpg',
];

export default function ServicesPage() {
  return (
    <div className="nf-page">
      <section className="nf-hero">
        <h1 className="nf-hl">
          <span className="l"><i style={{ '--i': 0 }}>Area of</i></span>
          <span className="l"><i style={{ '--i': 1 }}>expertise</i></span>
        </h1>
        <p className="nf-intro">
          Focused disciplines where lighting, art direction, and post-production work as one.
        </p>
      </section>

      <section className="nf-wrap nf-exp">
        <ul className="nf-sidel">
          {SERVICES.map((s, idx) => (
            <li key={s.slug}>
              <a href={`#s${idx}`}>{s.title}</a>
            </li>
          ))}
        </ul>
        <div>
          <Link className="pill" href="/projects">View our projects</Link>
        </div>
      </section>

      {SERVICES.map((s, idx) => (
        <article key={s.slug} className="nf-sv" id={`s${idx}`}>
          <div className="nf-art">
            <img src={SERVICE_IMAGES[idx % SERVICE_IMAGES.length]} alt={s.title} />
          </div>
          <div>
            <p className="nf-m">{s.stage} · {s.n}</p>
            <h2>{s.title}</h2>
            <p>{s.text}</p>
            <h3>Core deliverables</h3>
            <ul>
              {s.deliverables.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
            <div style={{ marginTop: '28px' }}>
              <Link className="nf-ul" href={`/services/${s.slug}`}>Explore {s.title} →</Link>
            </div>
          </div>
        </article>
      ))}

      <section className="nf-wrap">
        <h2>How we work</h2>
        <p className="nf-m">One repeatable method, used on every engagement.</p>
        <div className="nf-steps">
          {PROCESS.map((p) => (
            <div key={p.n}>
              <b>Step {p.n}</b>
              <h3>{p.title}</h3>
              <p className="nf-m">{p.detail || p.text}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="nf-wrap">
        <Faq />
      </div>
    </div>
  );
}
