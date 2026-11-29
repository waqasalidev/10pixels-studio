import Link from 'next/link';
import { SERVICES } from '@/lib/content';

export default function Services() {
  return (
    <section id="services" className="services">
      <div className="services__head">
        <h2 className="h2">What we do</h2>
        <Link className="pill pill--ghost" href="/services">All services</Link>
      </div>
      <ul className="services__list">
        {SERVICES.map((s) => (
          <li key={s.n}>
            <Link href={`/services/${s.slug}`} className="service" data-cursor="Open">
              <span className="service__n">{s.n}</span>
              <h3 className="service__title">{s.title}</h3>
              <p className="service__text">{s.text}</p>
              <span className="service__arrow" aria-hidden="true">↗</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
