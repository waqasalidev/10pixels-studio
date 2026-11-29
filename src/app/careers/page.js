import PageHead from '@/components/ui/PageHead';
import { SITE } from '@/lib/content';

export const metadata = { title: 'Careers — 10PIXELS' };

export default function CareersPage() {
  return (
    <div className="page">
      <PageHead label="Careers" title="Make it with us">
        There are no open roles right now, but we always like meeting people who care about craft.
      </PageHead>
      <section className="open">
        <h2 className="h2">Open application</h2>
        <p>Send a short note, a portfolio link and what you would like to make.</p>
        <a className="pill pill--big" href={`mailto:${SITE.email}?subject=Open%20application`}>Write to us</a>
      </section>
    </div>
  );
}
