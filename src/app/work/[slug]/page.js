import Link from 'next/link';
import { notFound } from 'next/navigation';
import StudioPackShell from '@/components/studio-pack/StudioPackShell';
import { getProjectBySlug, getProjects, getSiteSettings } from '@/lib/cms';
import { studioPackGrad } from '@/lib/studioPackProjects';

export const dynamicParams = true;

export async function generateStaticParams() {
  const projects = await getProjects();
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const [p, { site }] = await Promise.all([getProjectBySlug(slug), getSiteSettings()]);
  return { title: p ? `${p.title} · ${site.name}` : `Project · ${site.name}` };
}

export default async function WorkProjectPage({ params }) {
  const { slug } = await params;
  const [projects, fetched, { site }] = await Promise.all([
    getProjects(),
    getProjectBySlug(slug),
    getSiteSettings(),
  ]);

  const idx = projects.findIndex((p) => p.slug === slug);
  const project = fetched || (idx >= 0 ? projects[idx] : null);
  if (!project) notFound();

  const i = idx >= 0 ? idx : 0;
  const next = projects[(i + 1) % projects.length] || project;
  const gallery = (project.gallery || []).filter(Boolean);
  const servicesList = project.services?.length ? project.services.join(', ') : project.tag || 'Studio';
  const tagsList = (project.tags || []).filter(Boolean);

  return (
    <StudioPackShell>
      <section className="hero trionn-hero pj-hero-head">
        <canvas className="gl" />
        <div className="blob" />
        <div className="trionn-hero__words">
          <div className="sw" style={{ padding: 0 }}>
            <span>{(project.tag || 'WORK').toUpperCase()} — {project.year || '2026'} —</span>
          </div>
          <h1 data-split="">{project.title}</h1>
          {project.summary && <p className="pj-hero-sub rv">{project.summary}</p>}
        </div>
      </section>

      <section className="pj-section">
        <div
          className={`pj pj--hero clip${project.contain ? ' is-contain' : ''}`}
          style={{ '--g': studioPackGrad(i) }}
        >
          <img
            src={project.image || '/assets/work/window-light-portraits.jpg'}
            alt={project.title}
            style={{ objectPosition: project.pos || '50% 50%' }}
          />
        </div>

        <div className="meta">
          <div className="meta__item rv">
            <span className="meta__label">Category</span>
            <h3>{project.tag || 'Studio'}</h3>
          </div>
          <div className="meta__item rv">
            <span className="meta__label">Services</span>
            <h3>{servicesList}</h3>
          </div>
          <div className="meta__item rv">
            <span className="meta__label">Studio Role</span>
            <h3>{project.role || 'Creative & Production'}</h3>
          </div>
          <div className="meta__item rv">
            <span className="meta__label">Year</span>
            <h3>{project.year || '2026'}</h3>
          </div>
        </div>

        <div className="pj-overview">
          <div>
            <h2 data-split="">Project overview</h2>
          </div>
          <div>
            <p className="rv">
              {project.summary ||
                `Crafted at ${site.name}: ${project.title} brings together strategy, visual direction, and end-to-end production.`}
            </p>
            {tagsList.length > 0 && (
              <ul className="trionn-deliverables pj-tags">
                {tagsList.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      {gallery.length > 0 && (
        <section className="pj-section">
          <h2 data-split="">Gallery</h2>
          <div className="pj-gallery">
            {gallery.map((src, k) => (
              <div
                key={k}
                className={`pj pj--gal clip${gallery.length % 2 === 1 && k === 0 ? ' pj--wide' : ''}`}
                style={{ '--g': studioPackGrad(i + k + 2) }}
              >
                <img src={src} alt={`${project.title} — frame ${k + 1}`} loading="lazy" />
              </div>
            ))}
          </div>
        </section>
      )}

      <Link className="nxt" href={`/work/${next.slug}`}>
        <span className="meta__label">Next project ↗</span>
        <h2>{next.title}</h2>
      </Link>
    </StudioPackShell>
  );
}
