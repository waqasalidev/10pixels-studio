import StudioPackShell from '@/components/studio-pack/StudioPackShell';
import InsightsInteractive from '@/components/studio-pack/InsightsInteractive';
import { getInsights, getSiteSettings } from '@/lib/cms';

export async function generateMetadata() {
  const { site } = await getSiteSettings();
  return { title: `Insights · ${site.name}` };
}

export default async function InsightsPage() {
  const insights = await getInsights();

  return (
    <StudioPackShell>
      <section className="hero trionn-hero">
        <canvas className="gl" />
        <div className="blob" />
        <div className="trionn-hero__words">
          <div className="sw" style={{ padding: 0 }}><span>10PIXELS — STUDIO NOTES —</span></div>
          <h1 data-split="">Studio notes &amp; insights.</h1>
        </div>
      </section>

      <div className="mq">
        <div>
          Strategy ✦ Motion ✦ Film ✦ Craft ✦ Design ✦ Content ✦ Strategy ✦ Motion ✦ Film ✦ Craft ✦ Design ✦ Content ✦{' '}
        </div>
      </div>

      <InsightsInteractive insights={insights} />
    </StudioPackShell>
  );
}
