import StudioPackShell from '@/components/studio-pack/StudioPackShell';
import DarkroomTable from '@/components/studio-pack/DarkroomTable';
import AboutContactSheet from '@/components/studio-pack/AboutContactSheet';
import { getSiteSettings, getTeam } from '@/lib/cms';

export async function generateMetadata() {
  const { site } = await getSiteSettings();
  return { title: `About · ${site.name}` };
}

const STRIPS = [
  { label: 'Window Light', bg: 'linear-gradient(135deg,#332414,#0b090d)', img: '/assets/work/window-light-portraits.jpg' },
  { label: 'Editorial Set', bg: 'linear-gradient(135deg,#1d2430,#090b10)', img: '/assets/work/studio-fashion-editorial.jpg' },
  { label: 'Chrome & Glass', bg: 'linear-gradient(135deg,#2a1e12,#0c0a0e)', img: '/assets/work/chrome-and-glass.jpg' },
  { label: 'Stage 01', bg: 'linear-gradient(135deg,#262017,#0a0a0d)', img: '/assets/environments/hero-studio-backdrop.jpg' },
  { label: 'Motion Rig', bg: 'linear-gradient(135deg,#211b29,#09090d)', img: '/frames/ezgif-frame-045.jpg' },
  { label: 'Colour Proof', bg: 'linear-gradient(135deg,#2d1f18,#08080b)', img: '/frames/ezgif-frame-130.jpg' },
];

const DEFAULT_TEAM_IMGS = [
  '/assets/work/window-light-portraits.jpg',
  '/assets/work/studio-fashion-editorial.jpg',
  '/assets/work/chrome-and-glass.jpg',
  '/assets/environments/hero-studio-backdrop.jpg',
  '/frames/ezgif-frame-040.jpg',
  '/frames/ezgif-frame-080.jpg',
  '/frames/ezgif-frame-110.jpg',
  '/frames/ezgif-frame-165.jpg',
];

const DEFAULT_GALLERY = [
  { label: 'Portrait session', img: '/assets/work/window-light-portraits.jpg' },
  { label: 'Editorial lookbook', img: '/assets/work/studio-fashion-editorial.jpg' },
  { label: 'Reflection test', img: '/assets/work/chrome-and-glass.jpg' },
  { label: 'Cyclorama setup', img: '/assets/environments/hero-studio-backdrop.jpg' },
  { label: 'Light check', img: '/frames/ezgif-frame-015.jpg' },
  { label: 'Tethered review', img: '/frames/ezgif-frame-080.jpg' },
  { label: 'Strobe test', img: '/frames/ezgif-frame-130.jpg' },
  { label: 'Print proof', img: '/frames/ezgif-frame-180.jpg' },
];

export default async function AboutPage() {
  const [team, { studio }] = await Promise.all([getTeam(), getSiteSettings()]);
  const gallery = studio.aboutGallery
    ? studio.aboutGallery.map((g, i) => ({
        label: g.label || DEFAULT_GALLERY[i % DEFAULT_GALLERY.length].label,
        img: g.image,
      }))
    : DEFAULT_GALLERY;

  return (
    <StudioPackShell>
      <section className="hero trionn-hero">
        <canvas className="gl" />
        <div className="blob" />
        <div className="trionn-hero__words">
          <div className="sw" style={{ padding: 0 }}><span>STUDIO — CRAFT — LIGHT —</span></div>
          <h1 data-split="">{studio.aboutHeadline}</h1>
        </div>
      </section>

      <DarkroomTable prints={studio.darkroomPrints} />

      <div className="sw"><span>14+ YEARS — BEHIND THE LENS —</span></div>

      <section>
        <h2 data-split="">{studio.aboutYears}+ years behind the lens.</h2>
        <div className="stat" data-count={studio.aboutYears}>0</div>
        <div className="strips">
          {STRIPS.map((s, idx) => (
            <div key={s.label} className={`strip${idx === 2 ? ' act' : ''}`} style={{ background: s.bg }}>
              <img src={s.img} alt={s.label} />
              <span>{s.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 data-split="">Our values</h2>
        <div className="vals">
          {studio.aboutValues.map((val, idx) => (
            <div key={val} className="val rv">
              <span className="val__num">{String(idx + 1).padStart(2, '0')}</span>
              <h3>{val}</h3>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 data-split="">Studio team</h2>
        <div className="team">
          {team.map((m, idx) => (
            <div
              key={`${m.name}-${idx}`}
              className="mem"
              data-n={`${m.name} — ${m.role}`}
              style={{ background: 'linear-gradient(135deg,#241c14,#0b0a0e)' }}
            >
              <img src={m.image || DEFAULT_TEAM_IMGS[idx % DEFAULT_TEAM_IMGS.length]} alt={m.name} />
              <span>{m.name} — {m.role}</span>
            </div>
          ))}
        </div>
        <p id="idn" />
      </section>

      <section>
        <h2 data-split="">Words from set</h2>
        <div className="sp-wave" aria-hidden="true">
          <i /><i /><i /><i /><i /><i /><i /><i /><i />
        </div>
        <div className="tst">
          {studio.aboutTestimonials.map((t, idx) => (
            <div key={idx} className="t">
              <h3>{t.quote}</h3>
              <p style={{ marginTop: '14px' }}>{t.author}</p>
            </div>
          ))}
        </div>
        <div className="tabs">
          {studio.aboutTestimonials.map((_, idx) => (
            <button key={idx} type="button">{String(idx + 1).padStart(2, '0')}</button>
          ))}
        </div>
      </section>

      <section>
        <h2 data-split="">Brands</h2>
        <div className="brands brands--focus">
          {studio.aboutBrands.map((b) => (
            <span key={b}><em>{b}</em></span>
          ))}
        </div>
      </section>

      <section>
        <div className="vid rv">
          <img src="/assets/environments/hero-studio-backdrop.jpg" alt="10PIXELS Studio Stage" />
          <h2>Light shapes the subject.</h2>
        </div>
      </section>

      <AboutContactSheet gallery={gallery} />
    </StudioPackShell>
  );
}
