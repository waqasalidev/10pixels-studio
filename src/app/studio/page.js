import Link from 'next/link';
import StudioPackShell from '@/components/studio-pack/StudioPackShell';
import { getSiteSettings } from '@/lib/cms';

export async function generateMetadata() {
  const { site } = await getSiteSettings();
  return { title: `Studio · ${site.name}` };
}

const STUDIO_SERVICES = [
  {
    n: '01',
    title: 'Brand Identity & Strategy',
    text: 'Positioning, visual identity systems, art direction, and brand guidelines built to stand apart.',
  },
  {
    n: '02',
    title: 'Motion Design & Animation',
    text: '2D/3D motion graphics, title sequences, product reveals, and kinetic brand systems.',
  },
  {
    n: '03',
    title: 'Film & Video Production',
    text: 'Commercials, brand films, campaign reels, and full-crew studio or on-location shoots.',
  },
  {
    n: '04',
    title: 'Photography & Studio Production',
    text: 'Editorial, portrait, fashion, and product still-life photography lit and captured in-house.',
  },
  {
    n: '05',
    title: 'Digital & Graphic Design',
    text: 'Campaign key visuals, packaging, web interfaces, and print-ready design systems.',
  },
  {
    n: '06',
    title: 'Content Creation & Editing',
    text: 'Social-first video edits, colour grading, sound finishing, and multi-format campaign cutdowns.',
  },
];

const STUDIO_PILLARS = [
  {
    n: '01',
    title: 'One roof, six disciplines',
    text: 'Strategy, design, film, photography, motion, and post-production under a single creative direction.',
  },
  {
    n: '02',
    title: 'Consistent visual craft',
    text: 'Every frame, layout, and motion cut shares one unified look so your brand never feels fragmented.',
  },
  {
    n: '03',
    title: 'Built for modern launches',
    text: 'From hero campaign films to fast-turnaround social edits, deliverables arrive ready for every platform.',
  },
];

export default async function StudioPage() {
  const { site, studio } = await getSiteSettings();

  return (
    <StudioPackShell>
      <section className="hero trionn-hero">
        <canvas className="gl" />
        <div className="blob" />
        <div className="trionn-hero__words">
          <div className="sw" style={{ padding: 0 }}><span>10PIXELS — CREATIVE &amp; PRODUCTION STUDIO —</span></div>
          <h1 data-split="">Inside {site.name}.</h1>
        </div>
      </section>

      <div className="sw"><span>BRAND IDENTITY — MOTION — FILM — PHOTOGRAPHY — DIGITAL — CONTENT —</span></div>

      <section>
        <div className="two">
          <div>
            <h2 data-split="">A full-service visual studio.</h2>
          </div>
          <div>
            <p className="rv">
              {site.name} is a multidisciplinary creative studio combining brand strategy, design, film, photography,
              motion, and post-production. We partner with brands and founders to take ideas from first brief to
              launch-ready visuals under one roof.
            </p>
          </div>
        </div>
      </section>

      <section>
        <h2 data-split="">What we do</h2>
        <div className="vals">
          {STUDIO_SERVICES.map((item) => (
            <div key={item.n} className="val rv">
              <span className="val__num">{item.n}</span>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 data-split="">How a project moves</h2>
        <div className="steps">
          <div className="val rv">
            <span className="val__num">01</span>
            <h3>Strategy &amp; Direction</h3>
            <p>Research, creative brief, mood boards, and a clear visual direction before production begins.</p>
          </div>
          <div className="val rv">
            <span className="val__num">02</span>
            <h3>Production &amp; Design</h3>
            <p>Studio shoots, film sets, 2D/3D motion, and digital design executed by one cohesive team.</p>
          </div>
          <div className="val rv">
            <span className="val__num">03</span>
            <h3>Edit, Grade &amp; Launch</h3>
            <p>Retouching, colour grading, sound design, and cutdowns formatted for web, print, and social.</p>
          </div>
        </div>
      </section>

      <section>
        <h2 data-split="">Why {site.name}</h2>
        <div className="vals">
          {STUDIO_PILLARS.map((pillar) => (
            <div key={pillar.n} className="val rv">
              <span className="val__num">{pillar.n}</span>
              <h3>{pillar.title}</h3>
              <p>{pillar.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="two">
          <div>
            <h2 data-split="">Start a project</h2>
            <p className="rv" style={{ marginTop: '2.5vh' }}>
              {studio.studioLocation}<br />
              {studio.studioHours}<br />
              <a href={`mailto:${site.email}`} style={{ color: 'var(--ac)' }}>{site.email}</a>
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '14px', flexWrap: 'wrap' }}>
            <Link href="/contact" className="btn">
              Start a project ↗
            </Link>
            <Link href="/services" className="btn">
              Explore services ↗
            </Link>
          </div>
        </div>
      </section>
    </StudioPackShell>
  );
}
