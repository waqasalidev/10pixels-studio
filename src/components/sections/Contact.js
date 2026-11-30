import Link from 'next/link';
import { MENU } from '@/lib/content';
import { getSiteSettings } from '@/lib/cms';
import Marquee from '@/components/ui/Marquee';
import PixelsWordmark from '@/components/ui/PixelsWordmark';
import EnquiryForm from './EnquiryForm';
import Newsletter from './Newsletter';

export default async function Contact() {
  const { site, studio } = await getSiteSettings();
  return (
    <footer id="contact" className="contact">
      <Marquee />
      <p className="label">Let’s work together</p>
      <h2 className="contact__title">Step in front<br />of the <span className="t-slant">lens</span>.</h2>

      <div className="contact__grid">
        <EnquiryForm />
        <aside className="contact__side">
          <Newsletter />
          <div>
            <span className="label">Studio</span>
            <p><a href={`mailto:${site.email}`}>{site.email}</a></p>
            <p className="label">10Pixels Studio · By appointment</p>
          </div>
        </aside>
      </div>

      {/* Full Website Footer */}
      <div className="studio-footer">
        <div className="studio-footer__grid">
          <div className="studio-footer__brand">
            <Link href="/" className="studio-footer__logo-wrap" aria-label={site.name}>
              <img src="/10pixels logo.png" alt={site.name} className="studio-footer__logo" />
              <span className="studio-footer__logo-reveal" aria-hidden="true">
                <img src="/10pixels Favicon.png" alt="" className="studio-footer__logo-fav" />
                <span className="studio-footer__logo-type">
                  <PixelsWordmark className="header__logo-wordmark" />
                </span>
              </span>
            </Link>
            <p className="studio-footer__desc">
              {site.description}
            </p>
            <a href={`mailto:${site.email}`} className="studio-footer__mail">
              {site.email} ↗
            </a>
          </div>

          <nav className="studio-footer__col" aria-label="Footer navigation">
            <span className="label">Navigate</span>
            <ul>
              {MENU.map((m) => (
                <li key={m.href}>
                  <Link href={m.href}>{m.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="studio-footer__col">
            <span className="label">Services</span>
            <ul>
              <li><Link href="/services">Portrait &amp; Editorial</Link></li>
              <li><Link href="/services">Product &amp; Still Life</Link></li>
              <li><Link href="/services">Commercial Campaigns</Link></li>
              <li><Link href="/services">Daylight &amp; Blackout Stage</Link></li>
              <li><Link href="/contact">Book a Stage</Link></li>
            </ul>
          </div>

          <div className="studio-footer__col">
            <span className="label">Studio &amp; Connect</span>
            <ul>
              <li><span>{studio.studioHours}</span></li>
              <li><a href={`mailto:${site.email}`}>{site.email}</a></li>
              <li><Link href="/privacy-policy">Privacy Policy</Link></li>
              <li><Link href="/careers">Join the Crew</Link></li>
              <li><a href="#">Back to top ↑</a></li>
            </ul>
          </div>
        </div>

        <div className="studio-footer__giant" aria-hidden="true">
          <span>{site.name}</span>
        </div>

        <div className="contact__legal label">
          <span className="contact__brand">
            <img src="/10pixels Favicon.png" alt="" className="contact__mark" aria-hidden="true" />
            © {new Date().getFullYear()} {site.name}
          </span>
          <Link href="/privacy-policy">Privacy</Link>
          <Link href="/careers">Careers</Link>
          <span>Serving clients worldwide</span>
        </div>
      </div>
    </footer>
  );
}
