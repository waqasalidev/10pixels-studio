import StudioPackShell from '@/components/studio-pack/StudioPackShell';
import DarkroomTable from '@/components/studio-pack/DarkroomTable';
import AboutContactSheet from '@/components/studio-pack/AboutContactSheet';
import { getProjects, getServices, getSiteSettings } from '@/lib/cms';

export async function generateMetadata() {
  const { site } = await getSiteSettings();
  return { title: `About · ${site.name}` };
}

const STRIP_BGS = [
  'linear-gradient(135deg,#332414,#0b090d)',
  'linear-gradient(135deg,#1d2430,#090b10)',
  'linear-gradient(135deg,#2a1e12,#0c0a0e)',
  'linear-gradient(135deg,#262017,#0a0a0d)',
  'linear-gradient(135deg,#211b29,#09090d)',
  'linear-gradient(135deg,#2d1f18,#08080b)',
];

const FALLBACK_IMAGES = [
  '/assets/work/window-light-portraits.jpg',
  '/frames/ezgif-frame-045.jpg',
  '/frames/ezgif-frame-130.jpg',
  '/assets/work/chrome-and-glass.jpg',
  '/assets/work/studio-fashion-editorial.jpg',
  '/assets/environments/hero-studio-backdrop.jpg',
];

export default async function AboutPage() {
  const [{ studio }, services, projects] = await Promise.all([
    getSiteSettings(),
    getServices(),
    getProjects(),
  ]);

  const servicePrints = services.slice(0, 6).map((s, i) => ({
    title: s.title,
    image: s.image || projects[i]?.image || FALLBACK_IMAGES[i % FALLBACK_IMAGES.length],
  }));

  const strips = services.slice(0, 6).map((s, i) => ({
    label: s.title,
    bg: STRIP_BGS[i % STRIP_BGS.length],
    img: s.image || projects[i]?.image || FALLBACK_IMAGES[i % FALLBACK_IMAGES.length],
  }));

  const projectGallery = projects.slice(0, 8).map((p, i) => ({
    label: p.title,
    img: p.image || services[i % Math.max(1, services.length)]?.image || FALLBACK_IMAGES[i % FALLBACK_IMAGES.length],
  }));

  const gallery = studio.aboutGallery
    ? studio.aboutGallery.map((g, i) => ({
        label: g.label || projectGallery[i % Math.max(1, projectGallery.length)]?.label || `Frame ${i + 1}`,
        img: g.image,
      }))
    : projectGallery;

  const bannerImg = projects[0]?.image || services[0]?.image || '/assets/environments/hero-studio-backdrop.jpg';

  return (
    <StudioPackShell>
      <section className="hero trionn-hero">
        <canvas className="gl" />
        <div className="blob" />
        <div className="trionn-hero__words">
          <div className="sw" style={{ padding: 0 }}><span>10PIXELS — BRAND — MOTION — FILM —</span></div>
          <h1 data-split="">{studio.aboutHeadline}</h1>
        </div>
      </section>

      <DarkroomTable prints={studio.darkroomPrints || servicePrints} />

      <div className="sw"><span>{studio.aboutYears}+ YEARS — CREATIVE &amp; PRODUCTION —</span></div>

      <section>
        <h2 data-split="">{studio.aboutYears}+ years of visual craft.</h2>
        <div className="stat" data-count={studio.aboutYears}>0</div>
        <div className="strips">
          {strips.map((s, idx) => (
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
        <div className="founder rv">
          <div className={`founder__media${studio.founderImage ? ' is-photo' : ''}`}>
            <img
              src={studio.founderImage || '/10pixels Favicon.png'}
              alt="10PIXELS Founder"
              className="founder__img"
            />
            <span className="founder__badge">Founder · 10PIXELS</span>
          </div>
          <div className="founder__body">
            <span className="founder__kicker">Meet the founder</span>
            <h2 data-split="">{studio.founderHeadline || 'Built to unite strategy, design & production.'}</h2>
            {studio.founderBio ? (
              <p>{studio.founderBio}</p>
            ) : (
              <>
                <p>
                  10PIXELS was founded with a simple idea: brands shouldn&apos;t have to split their vision across
                  separate agencies for identity, motion, film, photography, digital design, and content editing.
                </p>
                <p>
                  Every project is guided from first strategy session to final frame under one creative direction —
                  keeping the craft sharp, consistent, and built for modern launches.
                </p>
              </>
            )}
          </div>
        </div>
      </section>

      <section>
        <h2 data-split="">Words from clients</h2>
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
          <img src={bannerImg} alt="10PIXELS Studio" />
          <h2>Every pixel moves the brand.</h2>
        </div>
      </section>

      <AboutContactSheet gallery={gallery} />
    </StudioPackShell>
  );
}
