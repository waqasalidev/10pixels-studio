import LogoBlast from '@/components/sections/LogoBlast';
import ProjectsOrbit from '@/components/sections/ProjectsOrbit';
import Intro from '@/components/sections/Intro';
import FeaturedList from '@/components/sections/FeaturedList';
import ProcessScroll from '@/components/sections/ProcessScroll';
import Services from '@/components/sections/Services';
import NextPage from '@/components/sections/NextPage';
import { getProjects } from '@/lib/cms';

export default async function HomePage() {
  const projects = await getProjects();
  const orbitProjects = projects.map((p) => ({
    slug: p.slug,
    title: p.title,
    tag: p.tag,
    src: p.image,
    href: `/projects/${p.slug}`,
  }));

  return (
    <>
      <LogoBlast />
      <ProjectsOrbit title="Selected work" projects={orbitProjects} />
      <Intro />
      <FeaturedList />
      <ProcessScroll />
      <Services />
      <NextPage />
    </>
  );
}
