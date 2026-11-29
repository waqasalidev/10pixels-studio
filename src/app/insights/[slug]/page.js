import Link from 'next/link';
import { notFound } from 'next/navigation';
import PageHead from '@/components/ui/PageHead';
import BookButton from '@/components/ui/BookButton';
import { getInsights } from '@/lib/cms';

export async function generateStaticParams() {
  const insights = await getInsights();
  return insights.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const insights = await getInsights();
  const article = insights.find((a) => a.slug === slug);
  return { title: article ? `${article.title} — 10PIXELS` : 'Insights — 10PIXELS' };
}

export default async function InsightDetailPage({ params }) {
  const { slug } = await params;
  const insights = await getInsights();
  const idx = insights.findIndex((a) => a.slug === slug);
  if (idx === -1) notFound();

  const article = insights[idx];
  const next = insights[(idx + 1) % insights.length];

  return (
    <div className="page">
      <div className="insight-back">
        <Link href="/insights" className="label">← All notes</Link>
      </div>
      <PageHead label={`${article.tag} · ${article.date} · ${article.read}`} title={article.title}>
        {article.excerpt}
      </PageHead>

      <article className="insight-body">
        {article.body.map((para, i) => (
          <p key={i}>{para}</p>
        ))}
      </article>

      <div className="case__cta">
        <div>
          <span className="label">Next note</span>
          <Link href={`/insights/${next.slug}`} className="h2 insight-next" data-cursor="Read">
            {next.title} →
          </Link>
        </div>
        <BookButton className="pill pill--big" />
      </div>
    </div>
  );
}
