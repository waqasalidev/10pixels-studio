import Link from 'next/link';
import { getInsights } from '@/lib/cms';

export const metadata = { title: 'Insights — 10PIXELS' };

export default async function InsightsPage() {
  const insights = await getInsights();
  return (
    <div className="nf-page">
      <section className="nf-hero">
        <h1 className="nf-hl">
          <span className="l"><i style={{ '--i': 0 }}>What we’re</i></span>
          <span className="l"><i style={{ '--i': 1 }}>learning.</i></span>
        </h1>
        <p className="nf-intro">
          Notes on lighting, production, and running studio shoots well.
        </p>
      </section>

      <section className="nf-wrap">
        <ul className="nf-posts">
          {insights.map((a) => (
            <li key={a.slug}>
              <Link href={`/insights/${a.slug}`} data-cursor="Read">
                <h2>{a.title}</h2>
                <span className="nf-m">{a.tag}</span>
                <em className="nf-m">{a.read} read</em>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
