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
      <section className="hero trionn-hero">
        <canvas className="gl" />
        <div className="blob" />
        <div className="trionn-hero__words">
          <div className="sw" style={{ padding: 0 }}><span>SELECTED — ARCHIVE —</span></div>
          <h1 data-split="">Our work</h1>
        </div>
      </section>

      <WorkFilterGrid projects={projects} />

      <div className="mq">
        <div>
          Light ✦ Frame ✦ Focus ✦ Light ✦ Frame ✦ Focus ✦ Light ✦ Frame ✦ Focus ✦ Light ✦ Frame ✦ Focus ✦ Light ✦ Frame ✦ Focus ✦{' '}
        </div>
      </div>

      <RawVsFinalStage shots={stageShots} />
    </StudioPackShell>
  );
}
