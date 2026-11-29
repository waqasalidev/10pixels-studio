import Faq from '@/components/sections/Faq';
import { SITE } from '@/lib/content';

export const metadata = { title: 'Contact — 10PIXELS' };

export default function ContactPage() {
  return (
    <div className="nf-page">
      <section className="nf-hero">
        <h1 className="nf-hl">
          <span className="l"><i style={{ '--i': 0 }}>Let’s start</i></span>
          <span className="l"><i style={{ '--i': 1 }}>something.</i></span>
        </h1>
        <p className="nf-intro">
          We collaborate with teams who value clarity, craft, and intentional lighting.
        </p>
      </section>

      <section className="nf-wrap nf-split">
        <div>
          <h2>Location</h2>
          <p className="nf-m">
            10Pixels Studio<br />
            360° Controlled Stage<br />
            Available worldwide
          </p>
        </div>
        <div>
          <h2>Join us</h2>
          <p className="nf-m">
            We work with photographers, retouchers, and producers who care about craft. Send a short note and your portfolio.
          </p>
          <a className="nf-ul" href={`mailto:${SITE.email}`} style={{ marginTop: '14px' }}>
            {SITE.email}
          </a>
        </div>
      </section>

      <div className="nf-wrap">
        <Faq />
      </div>
    </div>
  );
}
