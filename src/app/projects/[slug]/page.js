import Link from 'next/link';
import { notFound } from 'next/navigation';
import PageHead from '@/components/ui/PageHead';
import BookButton from '@/components/ui/BookButton';
import { getProjects } from '@/lib/cms';

export const dynamicParams = true;
export const generateStaticParams = async () => {
  const projects = await getProjects();
  return projects.map((p) => ({ slug: p.slug }));
};

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const projects = await getProjects();
  const p = projects.find((x) => x.slug === slug);
  return { title: p ? `${p.title} — 10PIXELS` : '10PIXELS' };
}

export default async function ProjectPage({ params }) {
  const { slug } = await params;
  const projects = await getProjects();
  const i = projects.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  const p = projects[i];
  const next = projects[(i + 1) % projects.length];

  return (
    <article className="page">
      <PageHead label={`${p.tag} · ${p.year}`} title={p.title}>{p.summary}</PageHead>

      <div className={`case__hero${p.contain ? ' case__hero--poster' : ''}`}>
        <img src={p.image} alt={p.title} style={{ objectPosition: p.pos }} />
      </div>

      <dl className="case__meta">
        <div><dt className="label">Studio</dt><dd>10PIXELS Studio</dd></div>
        <div><dt className="label">Role</dt><dd>{p.role || 'Creative & Production'}</dd></div>
        <div><dt className="label">Services</dt><dd>{p.services?.length ? p.services.join(', ') : p.tag}</dd></div>
        <div><dt className="label">Year</dt><dd>{p.year || '2026'}</dd></div>
      </dl>

      <div className="case__body">
        <h2 className="case__h">The approach</h2>
        <p>
          {p.summary} Crafted end-to-end at 10PIXELS Studio with unified direction across strategy, design, production, and finishing.
        </p>
      </div>

      {(p.gallery || []).length > 0 && (
        <div className="case__gallery">
          {(p.gallery || []).map((g, k) => (
            <figure key={k} className={`case__fig${g.endsWith('.svg') ? ' case__fig--poster' : ''}${k === 0 ? ' case__fig--wide' : ''}`}>
              <img src={g} alt={`${p.title} frame ${k + 1}`} loading="lazy" />
            </figure>
          ))}
        </div>
      )}

      <Link href={`/projects/${next.slug}`} className="case__next" data-cursor="Next">
        <span className="label">Next project</span>
        <span className="case__nexttitle">{next.title} →</span>
      </Link>

      <div className="case__cta">
        <p className="h2">Have a project in mind?</p>
        <BookButton className="pill pill--big" />
      </div>
    </article>
  );
}
