import Link from 'next/link';
import { RECOGNITION } from '@/lib/content';

export const metadata = { title: 'Recognition — 10PIXELS' };

export default function RecognitionPage() {
  return (
    <div className="nf-page">
      <section className="nf-hero">
        <h1 className="nf-hl">
          <span className="l"><i style={{ '--i': 0 }}>Recognition</i></span>
          <span className="l"><i style={{ '--i': 1 }}>follows care.</i></span>
        </h1>
        <p className="nf-intro">
          Awards, exhibitions, and features from the platforms that judge visual craft.
        </p>
      </section>

      <section className="nf-wrap">
        <div className="nf-awg">
          {RECOGNITION.map((r, i) => (
            <div key={i} className="nf-aw">
              <h3>{r.category}</h3>
              <ul>
                <li>{r.title}</li>
                <li>{r.project}</li>
                <li>Year · {r.year}</li>
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="nf-wrap nf-cta">
        <p className="nf-lead">Have a brief with us in mind? Tell us what you are building.</p>
        <Link className="pill" href="/contact">Start a project</Link>
      </section>
    </div>
  );
}
