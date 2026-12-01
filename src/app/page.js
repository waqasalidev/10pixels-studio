import LogoBlast from '@/components/sections/LogoBlast';
import ProjectsOrbit from '@/components/sections/ProjectsOrbit';
import Intro from '@/components/sections/Intro';
import WorksSection from '@/components/sections/WorksSection';
import ProcessScroll from '@/components/sections/ProcessScroll';
import NextPage from '@/components/sections/NextPage';
import { getProjects, getServices, getSiteSettings } from '@/lib/cms';

const SERVICE_IMAGES = [
  '/assets/work/window-light-portraits.jpg',
  '/assets/work/chrome-and-glass.jpg',
  '/assets/work/studio-fashion-editorial.jpg',
  '/assets/environments/hero-studio-backdrop.jpg',
];

export default async function HomePage() {
  const [projects, services, { site, intro }] = await Promise.all([
    getProjects(),
    getServices(),
    getSiteSettings(),
  ]);

  const orbitProjects = projects.map((p) => ({
    slug: p.slug,
    title: p.title,
    tag: p.tag,
    src: p.image,
    href: `/projects/${p.slug}`,
  }));

  const servicesList = services.map((s, i) => ({
    slug: s.slug || String(i),
    title: s.title,
    tag: s.stage || s.deliverables?.[0] || 'Studio',
    year: s.n || String(i + 1).padStart(2, '0'),
    src: s.image || SERVICE_IMAGES[i % SERVICE_IMAGES.length],
    href: s.slug ? `/services/${s.slug}` : '/services',
  }));

  return (
    <>
      <LogoBlast headline={site.headline} subline={site.subline} />
      <Intro statement={intro.statement} />
      <ProjectsOrbit title="Selected work" projects={orbitProjects} allHref="/work" allLabel="All works ↗" />
      <WorksSection title="Our services" works={servicesList} allHref="/services" allLabel="All services ↗" />
      <ProcessScroll />
      <NextPage />
    </>
  );
}
