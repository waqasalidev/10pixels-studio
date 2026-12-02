import Link from 'next/link';
import { notFound } from 'next/navigation';
import StudioPackShell from '@/components/studio-pack/StudioPackShell';
import { getInsightBySlug, getInsights, getSiteSettings } from '@/lib/cms';

export const dynamicParams = true;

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
  const [insights, fetched] = await Promise.all([getInsights(), getInsightBySlug(slug)]);
  const idx = insights.findIndex((a) => a.slug === slug);
  const article = fetched || (idx >= 0 ? insights[idx] : null);
  if (!article) notFound();

  const safeIdx = idx >= 0 ? idx : 0;
  const next = insights[(safeIdx + 1) % insights.length] || article;
  const cover = article.image || DEFAULT_COVERS[safeIdx % DEFAULT_COVERS.length];

  return (
    <StudioPackShell>
      <section className="hero trionn-hero pj-hero-head">
        <canvas className="gl" />
        <div className="blob" />
        <div className="trionn-hero__words">
          <div className="sw" style={{ padding: 0 }}>
            <span>{(article.tag || 'INSIGHT').toUpperCase()} — {article.date || '2026'} —</span>
          </div>
          <h1 data-split="">{article.title}</h1>
          <p className="pj-hero-sub rv">{article.tag} · {article.date} · {article.read} read</p>
        </div>
      </section>

      <section>
        <div className="pj pj--hero clip">
          <img src={cover} alt={article.title} />
        </div>
        <div style={{ maxWidth: '68ch', marginTop: '5vh', display: 'grid', gap: '20px' }}>
          {(article.body || []).map((para, i) => (
            <p key={i} className="rv" style={{ fontSize: '1.08rem', lineHeight: 1.75 }}>
              {para}
            </p>
          ))}
        </div>
      </section>

      <Link className="nxt" href={`/insights/${next.slug}`} data-cursor="Read">
        <span className="meta__label">Next note ↗</span>
        <h2>{next.title}</h2>
      </Link>
    </StudioPackShell>
  );
}
