import StudioPackShell from '@/components/studio-pack/StudioPackShell';
import ContactStagePlanner from '@/components/studio-pack/ContactStagePlanner';
import BookButton from '@/components/ui/BookButton';
import { getFaqs, getProjects, getServices, getSiteSettings } from '@/lib/cms';

export async function generateMetadata() {
  const { site } = await getSiteSettings();
  return { title: `Contact · ${site.name}` };
}

export default async function ContactPage() {
  const [faqs, services, projects, { site, studio }] = await Promise.all([
    getFaqs(),
    getServices(),
    getProjects(),
    getSiteSettings(),
  ]);

  return (
    <StudioPackShell>
      <section className="hero trionn-hero">
        <canvas className="gl" />
        <div className="vbg" />
        <div className="lion" />
        <div className="trionn-hero__words">
          <div className="sw" style={{ padding: 0 }}><span>BOOKINGS — 10PIXELS STUDIO —</span></div>
          <h1 data-split="">Start a project.</h1>
          <div style={{ marginTop: '28px' }}>
            <BookButton className="pill pill--big" />
          </div>
        </div>
      </section>

      <ContactStagePlanner services={services} projects={projects} />

      <section>
        <div className="two">
          <div>
            <h2 data-split="">Studio</h2>
            <p className="rv" style={{ marginTop: '2.5vh' }}>
              {studio.studioLocation}<br />
              {studio.studioHours}<br />
              <a href={`mailto:${site.email}`} style={{ color: 'var(--ac)' }}>{site.email}</a>
            </p>
          </div>
          <div>
            <h2 data-split="">Team</h2>
            <p className="rv" style={{ marginTop: '2.5vh' }}>
              Brand strategists, motion designers, directors &amp; editors: <a href={`mailto:${site.email}`} style={{ color: 'var(--ac)' }}>{site.email}</a>
            </p>
          </div>
        </div>
      </section>

      <section>
        <h2 data-split="">Frequently asked questions</h2>
        <div style={{ marginTop: '3vh' }}>
          {faqs.map((item) => (
            <div key={item.q} className="faq">
              <button type="button">
                <span>{item.q}</span>
              </button>
              <div>
                <p>{item.a}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </StudioPackShell>
  );
}
