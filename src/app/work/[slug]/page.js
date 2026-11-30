import Link from 'next/link';
import { notFound } from 'next/navigation';
import StudioPackShell from '@/components/studio-pack/StudioPackShell';
import { getSiteSettings, getWorkProjectBySlug, getWorkProjects } from '@/lib/cms';
import { studioPackGrad } from '@/lib/studioPackProjects';

export const dynamicParams = true;

export async function generateStaticParams() {
  const projects = await getWorkProjects();
  return projects.map(([slug]) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const [p, { site }] = await Promise.all([getWorkProjectBySlug(slug), getSiteSettings()]);
  return { title: p ? `${p[1]} · ${site.name}` : `Project · ${site.name}` };
}

export default async function WorkProjectPage({ params }) {
  const { slug } = await params;
  const [projects, { site }] = await Promise.all([getWorkProjects(), getSiteSettings()]);
  let i = projects.findIndex(([s]) => s === slug);
  let current = i >= 0 ? projects[i] : await getWorkProjectBySlug(slug);
  if (!current) notFound();
  if (i < 0) i = 0;

  const [, title, desc, services, img, gallery = [], year = '2026'] = current;
  const [nextSlug, nextTitle] = projects[(i + 1) % projects.length];
  const imgA = gallery[0] || projects[(i + 1) % projects.length]?.[4] || img;
  const imgB = gallery[1] || projects[(i + 2) % projects.length]?.[4] || img;

  return (
    <StudioPackShell>
      <section className="hero">
        <canvas className="gl" />
        <div className="blob" />
        <h1 data-split="">{title}</h1>
        {desc && <p className="rv">{desc}</p>}
      </section>

      <section>
        <div className="pj clip" style={{ '--g': studioPackGrad(i) }}>
          <img src={img} alt={title} />
        </div>
        <div className="meta">
          <div className="rv">
            <p>Services</p>
            <h3>{services}</h3>
          </div>
          <div className="rv">
            <p>Year</p>
            <h3>{year}</h3>
          </div>
          <div className="rv">
            <p>Studio</p>
            <h3>{site.name}</h3>
          </div>
        </div>
        <h2 data-split="">Challenge and approach</h2>
        <p className="rv" style={{ marginTop: '3vh' }}>
          Crafted at {site.name}: {title} brings together clarity, deliberate visual direction, and purposeful lighting.
        </p>
      </section>

      <section>
        <div className="two">
          <div className="pj clip" style={{ '--g': studioPackGrad(i + 3), aspectRatio: '1' }}>
            <img src={imgA} alt={`${title} detail 1`} />
          </div>
          <div className="pj clip" style={{ '--g': studioPackGrad(i + 7), aspectRatio: '1', marginTop: '4vh' }}>
            <img src={imgB} alt={`${title} detail 2`} />
          </div>
        </div>
      </section>

      <Link className="nxt" href={`/work/${nextSlug}`}>
        <p>Next project ↗</p>
        <h2>{nextTitle}</h2>
      </Link>
    </StudioPackShell>
  );
}
