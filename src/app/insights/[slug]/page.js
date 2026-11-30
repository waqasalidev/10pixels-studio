import Link from 'next/link';
import { notFound } from 'next/navigation';
import StudioPackShell from '@/components/studio-pack/StudioPackShell';
import { getInsights, getSiteSettings } from '@/lib/cms';

const DEFAULT_COVERS = [
  '/assets/work/window-light-portraits.jpg',
  '/assets/work/studio-fashion-editorial.jpg',
  '/assets/work/chrome-and-glass.jpg',
  '/assets/environments/hero-studio-backdrop.jpg',
];

export async function generateStaticParams() {
  const insights = await getInsights();
  return insights.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const [insights, { site }] = await Promise.all([getInsights(), getSiteSettings()]);
  const article = insights.find((a) => a.slug === slug);
  return { title: article ? `${article.title} · ${site.name}` : `Insights · ${site.name}` };
}

export default async function InsightDetailPage({ params }) {
  const { slug } = await params;
  const insights = await getInsights();
  const idx = insights.findIndex((a) => a.slug === slug);
  if (idx === -1) notFound();

  const article = insights[idx];
  const next = insights[(idx + 1) % insights.length];
  const cover = DEFAULT_COVERS[idx % DEFAULT_COVERS.length];

  return (
    <StudioPackShell>
      <section className="hero">
        <canvas className="gl" />
        <div className="blob" />
        <h1 data-split="">{article.title}</h1>
        <p className="rv">{article.tag} · {article.date} · {article.read} read</p>
      </section>

      <section>
        <div className="pj clip">
          <img src={cover} alt={article.title} />
        </div>
        <div style={{ maxWidth: '68ch', marginTop: '5vh', display: 'grid', gap: '20px' }}>
          {article.body.map((para, i) => (
            <p key={i} className="rv" style={{ fontSize: '1.08rem', lineHeight: 1.75 }}>
              {para}
            </p>
          ))}
        </div>
      </section>

      <Link className="nxt" href={`/insights/${next.slug}`} data-cursor="Read">
        <p>Next note ↗</p>
        <h2>{next.title}</h2>
      </Link>
    </StudioPackShell>
  );
}
