import StudioSection from '@/components/sections/StudioSection';
import { TEAM, INTRO, VALUES } from '@/lib/content';

export const metadata = { title: 'About — 10PIXELS' };

const GRADIENTS = [
  'linear-gradient(135deg,#2a3a8c,#9da8ff)',
  'linear-gradient(135deg,#1f4d3a,#c8e6b0)',
  'linear-gradient(135deg,#5a2a1f,#ffb08a)',
  'linear-gradient(135deg,#3a1f5a,#d8a8ff)',
];

const EXTRA_VALUES = [
  ...VALUES,
  { title: 'Purposeful decisions', text: 'As an independent studio we put craft ahead of volume, even when it takes longer.' },
  { title: 'Clarity over noise', text: 'Every light, modifier, and frame is placed for a reason — nothing decorative without purpose.' },
  { title: 'Built to last', text: 'Images graded and retouched by hand so they hold up in print, web, and campaign.' },
];

export default function StudioPage() {
  return (
    <div className="nf-page">
      <section className="nf-hero">
        <h1 className="nf-hl">
          <span className="l"><i style={{ '--i': 0 }}>We are an independent</i></span>
          <span className="l"><i style={{ '--i': 1 }}>photography studio</i></span>
          <span className="l"><i style={{ '--i': 2 }}>built around light.</i></span>
        </h1>
        <p className="nf-intro">{INTRO.statement}</p>
      </section>

      <section className="nf-wrap nf-split">
        <p className="nf-lead">
          We build productions around ideas. Every shoot is led by the photographers, lighting directors, and retouchers the brief actually needs.
        </p>
        <div>
          <p className="nf-m">10Pixels Studio</p>
          <p className="nf-stat">360° controlled stage.</p>
          <p className="nf-m">
            From portraits in window light to high-spec chrome and glass still life, we control every reflection, colour profile, and final print from one roof.
          </p>
        </div>
      </section>

      <section className="nf-wrap">
        <div className="nf-cnt">
          {INTRO.stats.map((s) => (
            <div key={s.label}>
              <strong>{s.value}{s.suffix}</strong>
              <span className="nf-m">{s.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="nf-wrap">
        <h2>Our values</h2>
        <div className="nf-vg">
          {EXTRA_VALUES.map((v) => (
            <div key={v.title}>
              <h3>{v.title}</h3>
              <p className="nf-m">{v.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="nf-wrap">
        <h2>How we work</h2>
        <p className="nf-m">One repeatable method, used on every shoot.</p>
        <div className="nf-steps">
          <div>
            <b>Step 1</b>
            <h3>Understand</h3>
            <p className="nf-m">We listen first. Knowing your brief, audience, and usage lets us design the lighting before shoot day.</p>
          </div>
          <div>
            <b>Step 2</b>
            <h3>Light & shoot</h3>
            <p className="nf-m">Every set-up is tethered live so we refine expression, styling, and highlights together on set.</p>
          </div>
          <div>
            <b>Step 3</b>
            <h3>Finish by hand</h3>
            <p className="nf-m">Selected frames are colour-graded and retouched in-house for print, web, and campaign delivery.</p>
          </div>
        </div>
      </section>

      <StudioSection />

      <section className="nf-wrap nf-split">
        <div>
          <h2>{TEAM[0].name}</h2>
          <p className="nf-m">{TEAM[0].role}</p>
        </div>
        <p className="nf-lead">
          “A great frame is never an accident. You build the room, shape the light, and wait for the moment to land.”
        </p>
      </section>

      <section className="nf-wrap">
        <h2>Different skills. One standard.</h2>
        <p className="nf-m">A team defined by shared standards, not job titles.</p>
        <ul className="nf-team">
          {TEAM.map((m, i) => (
            <li key={m.name}>
              <div className="nf-av" style={{ background: GRADIENTS[i % GRADIENTS.length] }}>
                {m.name[0]}
              </div>
              <h3>{m.name}</h3>
              <span className="nf-m">{m.role}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="nf-wrap">
        <h2>Client stories</h2>
        <p className="nf-m">Great work comes from partnership. Here is what clients say.</p>
        <div className="nf-qs">
          <blockquote>
            <p>“The 10Pixels crew handled a three-day lookbook calmly and with extraordinary attention to lighting. Every frame matched.”</p>
            <cite>Fashion Lookbook<br /><span className="nf-m">Creative Director · London</span></cite>
          </blockquote>
          <blockquote>
            <p>“Shooting chrome bottles usually takes days of retouching. Their set-up nailed the reflections straight out of camera.”</p>
            <cite>Product Campaign<br /><span className="nf-m">Brand Founder · Dubai</span></cite>
          </blockquote>
          <blockquote>
            <p>“Reliable, calm on set, and razor-sharp on colour. We book the studio before anything else on our calendar.”</p>
            <cite>Editorial Portrait<br /><span className="nf-m">Art Director · New York</span></cite>
          </blockquote>
        </div>
      </section>
    </div>
  );
}
