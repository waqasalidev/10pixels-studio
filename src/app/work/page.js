import StudioPackShell from '@/components/studio-pack/StudioPackShell';
import RawVsFinalStage from '@/components/studio-pack/RawVsFinalStage';
import WorkFilterGrid from '@/components/studio-pack/WorkFilterGrid';
import { getSiteSettings, getWorkProjects } from '@/lib/cms';

export async function generateMetadata() {
  const { site } = await getSiteSettings();
  return { title: `Work · ${site.name}` };
}

export default async function WorkPage() {
  const projects = await getWorkProjects();
  const stageShots = projects.slice(0, 3).map(([slug, title, , , img]) => ({
    id: slug,
    title,
    img,
    pos: '50% 35%',
  }));

  return (
    <StudioPackShell>
      <section className="hero">
        <canvas className="gl" />
        <div className="blob" />
        <h1 data-split="">Our work</h1>
      </section>

      <RawVsFinalStage shots={stageShots} />

      <div className="mq">
        <div>
          Light ✦ Frame ✦ Focus ✦ Light ✦ Frame ✦ Focus ✦ Light ✦ Frame ✦ Focus ✦ Light ✦ Frame ✦ Focus ✦ Light ✦ Frame ✦ Focus ✦ Light ✦ Frame ✦ Focus ✦{' '}
        </div>
      </div>

      <WorkFilterGrid projects={projects} />
    </StudioPackShell>
  );
}
