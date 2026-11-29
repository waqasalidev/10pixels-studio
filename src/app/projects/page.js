import Link from 'next/link';
import { getProjects } from '@/lib/cms';

export const metadata = { title: 'Work — 10PIXELS' };

export default async function ProjectsPage() {
  const projects = await getProjects();
  return (
    <div className="nf-page">
      <section className="nf-hero">
        <h1 className="nf-hl">
          <span className="l"><i style={{ '--i': 0 }}>Our work</i></span>
        </h1>
        <p className="nf-intro">
          A curated showcase of portrait, fashion, product, and campaign photography crafted inside 10Pixels Studio.
        </p>
      </section>

      <section className="nf-wrap nf-pg">
        {projects.map((p) => (
          <Link key={p.slug} href={`/projects/${p.slug}`} className="nf-pc" data-cursor="Open">
            <div className="nf-art">
              <img src={p.image} alt={p.title} style={{ objectPosition: p.pos || '50% 50%' }} />
            </div>
            <h2>{p.title}</h2>
            <p className="nf-m">{p.summary}</p>
            <span className="nf-ul">Explore project</span>
          </Link>
        ))}
      </section>

      <section className="nf-wrap nf-cta">
        <p className="nf-lead">
          We have delivered productions for clients around the world. If you want to see work close to your own brief, we will gladly share relevant examples.
        </p>
        <Link className="pill" href="/contact">Contact us</Link>
      </section>
    </div>
  );
}
