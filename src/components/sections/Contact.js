import Link from 'next/link';
import { SITE } from '@/lib/content';
import Marquee from '@/components/ui/Marquee';
import EnquiryForm from './EnquiryForm';
import Newsletter from './Newsletter';

export default function Contact() {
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
            <p>{SITE.email}</p>
            <p className="label">10Pixels Studio · By appointment</p>
          </div>
        </aside>
      </div>

      <div className="contact__legal label">
        <span className="contact__brand">
          <img src="/10pixels Favicon.png" alt="" className="contact__mark" aria-hidden="true" />
          © {new Date().getFullYear()} {SITE.name}
        </span>
        <Link href="/privacy-policy">Privacy</Link>
        <Link href="/careers">Careers</Link>
        <span>Serving clients worldwide</span>
      </div>
    </footer>
  );
}
