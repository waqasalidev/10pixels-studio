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

function renderSpans(block) {
  const defs = block.markDefs || [];
  return (block.children || []).map((child, idx) => {
    let node = child.text || '';
    const marks = child.marks || [];
    for (const mark of marks) {
      if (mark === 'strong') node = <strong key={`${idx}-s`}>{node}</strong>;
      else if (mark === 'em') node = <em key={`${idx}-e`}>{node}</em>;
      else if (mark === 'underline') node = <u key={`${idx}-u`}>{node}</u>;
      else if (mark === 'code') node = <code key={`${idx}-c`}>{node}</code>;
      else {
        const def = defs.find((d) => d._key === mark);
        if (def?.href) {
          node = (
            <a key={`${idx}-l`} href={def.href} target="_blank" rel="noreferrer">
              {node}
            </a>
          );
        }
      }
    }
    return <span key={child._key || idx}>{node}</span>;
  });
}

function renderRichBody(body = []) {
  const out = [];
  let listBuf = null;
  let listType = null;

  const flushList = (key) => {
    if (!listBuf) return;
    const Tag = listType === 'number' ? 'ol' : 'ul';
    out.push(
      <Tag key={`list-${key}`} className="insight-body__list rv">
        {listBuf}
      </Tag>
    );
    listBuf = null;
    listType = null;
  };

  body.forEach((item, i) => {
    if (typeof item === 'string') {
      flushList(i);
      out.push(<p key={i} className="rv">{item}</p>);
      return;
    }

    if (item?._type === 'image' && item.url) {
      flushList(i);
      out.push(
        <figure key={item._key || i} className="insight-body__fig rv">
          <img src={item.url} alt={item.alt || ''} loading="lazy" />
          {item.caption && <figcaption>{item.caption}</figcaption>}
        </figure>
      );
      return;
    }

    if (item?._type === 'block') {
      if (item.listItem) {
        const nextType = item.listItem === 'number' ? 'number' : 'bullet';
        if (listBuf && listType !== nextType) flushList(i);
        if (!listBuf) {
          listBuf = [];
          listType = nextType;
        }
        listBuf.push(<li key={item._key || i}>{renderSpans(item)}</li>);
        return;
      }

      flushList(i);
      const content = renderSpans(item);
      const key = item._key || i;
      if (item.style === 'h2') out.push(<h2 key={key} className="rv">{content}</h2>);
      else if (item.style === 'h3') out.push(<h3 key={key} className="rv">{content}</h3>);
      else if (item.style === 'h4') out.push(<h4 key={key} className="rv">{content}</h4>);
      else if (item.style === 'blockquote') out.push(<blockquote key={key} className="rv">{content}</blockquote>);
      else out.push(<p key={key} className="rv">{content}</p>);
    }
  });

  flushList('end');
  return out;
}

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
        <div className="insight-body">
          {renderRichBody(article.body || [])}
        </div>
      </section>

      <Link className="nxt" href={`/insights/${next.slug}`} data-cursor="Read">
        <span className="meta__label">Next note ↗</span>
        <h2>{next.title}</h2>
      </Link>
    </StudioPackShell>
  );
}
