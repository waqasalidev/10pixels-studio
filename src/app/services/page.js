import StudioPackShell from '@/components/studio-pack/StudioPackShell';
import LightSculptor3D from '@/components/studio-pack/LightSculptor3D';
import ServicesInteractive from '@/components/studio-pack/ServicesInteractive';
import { getServices, getSiteSettings } from '@/lib/cms';

export async function generateMetadata() {
  const { site } = await getSiteSettings();
  return { title: `Services · ${site.name}` };
}

const DEFAULT_IMAGES = [
  '/assets/work/window-light-portraits.jpg',
  '/assets/work/chrome-and-glass.jpg',
  '/assets/work/studio-fashion-editorial.jpg',
  '/assets/environments/hero-studio-backdrop.jpg',
  '/frames/ezgif-frame-045.jpg',
  '/frames/ezgif-frame-130.jpg',
];

const DEFAULT_BGS = [
  'linear-gradient(135deg,#2a1e12,#0c0a0e)',
  'linear-gradient(135deg,#1d2430,#090b10)',
  'linear-gradient(135deg,#262017,#0a0a0d)',
  'linear-gradient(135deg,#332414,#09080c)',
  'linear-gradient(135deg,#211b29,#09090d)',
  'linear-gradient(135deg,#2d1f18,#08080b)',
];

export default async function ServicesPage() {
  const cmsServices = await getServices();
  const blocks = cmsServices.map((s, idx) => ({
    n: s.n || String(idx + 1).padStart(2, '0'),
    stage: s.stage || '',
    title: s.title,
    text: s.text || '',
    items: s.deliverables?.length ? s.deliverables : [],
    bg: DEFAULT_BGS[idx % DEFAULT_BGS.length],
    img: s.image || DEFAULT_IMAGES[idx % DEFAULT_IMAGES.length],
  }));

  return (
    <StudioPackShell>
      <section className="hero trionn-hero">
        <canvas className="gl" />
        <div className="blob" />
        <div className="trionn-hero__words">
          <div className="sw" style={{ padding: 0 }}><span>CAPABILITIES — STAGE —</span></div>
          <h1 data-split="">Studio services</h1>
        </div>
      </section>

      <ServicesInteractive blocks={blocks} />

      <div className="sw"><span>Brand Identity — Motion — Film —</span></div>
      <div className="sw"><span>Photography — Digital — Content —</span></div>

      <LightSculptor3D />

      <section style={{ background: 'var(--bg)', position: 'relative' }}>
        <h2 data-split="">Studio equipment</h2>
        <div className="stack">
          <div className="rv">
            <h3>Cameras &amp; Optics</h3>
            <ul style={{ marginTop: '12px' }}>
              <li>100MP Medium Format</li>
              <li>Cinema &amp; stills</li>
              <li>Macro &amp; tilt-shift</li>
            </ul>
          </div>
          <div className="rv">
            <h3>Lighting</h3>
            <ul style={{ marginTop: '12px' }}>
              <li>Profoto &amp; Broncolor</li>
              <li>4K HDR LEDs</li>
              <li>Octaboxes &amp; scrims</li>
            </ul>
          </div>
          <div className="rv">
            <h3>Stage</h3>
            <ul style={{ marginTop: '12px' }}>
              <li>Cyclorama stage</li>
              <li>Capture One tethering</li>
              <li>EIZO monitors</li>
            </ul>
          </div>
          <div className="rv">
            <h3>Finishing</h3>
            <ul style={{ marginTop: '12px' }}>
              <li>16-bit grading</li>
              <li>Print proofing</li>
              <li>Same-day selects</li>
            </ul>
          </div>
        </div>
      </section>

      <section>
        <h2 data-split="">How a shoot works</h2>
        <div className="steps">
          <div className="val rv"><p>01</p><h3>Brief &amp; Light Plan</h3></div>
          <div className="val rv"><p>02</p><h3>Shoot &amp; Tether</h3></div>
          <div className="val rv"><p>03</p><h3>Grade &amp; Deliver</h3></div>
        </div>
      </section>
    </StudioPackShell>
  );
}
