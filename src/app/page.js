import LogoBlast from '@/components/sections/LogoBlast';
import ProjectsOrbit from '@/components/sections/ProjectsOrbit';
import Intro from '@/components/sections/Intro';
import WorksSection from '@/components/sections/WorksSection';
import ProcessScroll from '@/components/sections/ProcessScroll';
import ServicesSection from '@/components/sections/ServicesSection';
import NextPage from '@/components/sections/NextPage';
import { getProjects, getServices } from '@/lib/cms';

export default async function HomePage() {
  const [projects, services] = await Promise.all([getProjects(), getServices()]);

  const orbitProjects = projects.map((p) => ({
    slug: p.slug,
    title: p.title,
    tag: p.tag,
    src: p.image,
    href: `/projects/${p.slug}`,
  }));

  const worksList = projects.map((p) => ({
    slug: p.slug,
    title: p.title,
    tag: p.tag,
    year: p.year,
    src: p.image,
    href: `/projects/${p.slug}`,
  }));

  return (
    <>
      <LogoBlast />
      <ProjectsOrbit title="Selected work" projects={orbitProjects} />
      <Intro />
      <WorksSection title="Our works" works={worksList} allHref="/projects" />
      <ProcessScroll />
      <ServicesSection title="Our services" services={services} />
      <NextPage />
    </>
  );
}
