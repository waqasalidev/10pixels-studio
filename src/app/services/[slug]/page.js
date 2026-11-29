import { notFound } from 'next/navigation';
import PageHead from '@/components/ui/PageHead';
import BookButton from '@/components/ui/BookButton';
import Faq from '@/components/sections/Faq';
import { SERVICES, PROCESS } from '@/lib/content';

export const dynamicParams = false;
export const generateStaticParams = () => SERVICES.map((s) => ({ slug: s.slug }));

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const s = SERVICES.find((x) => x.slug === slug);
  return { title: s ? `${s.title} — 10PIXELS` : '10PIXELS' };
}

export default async function ServicePage({ params }) {
  const { slug } = await params;
  const s = SERVICES.find((x) => x.slug === slug);
  if (!s) notFound();

  return (
    <div className="page">
      <PageHead label={`${s.stage} · ${s.n}`} title={s.title}>{s.text}</PageHead>

      <section className="deliver">
        <h2 className="h2">What you get</h2>
        <ul>
          {s.deliverables.map((d, i) => (
            <li key={d}><span className="label">{String(i + 1).padStart(2, '0')}</span>{d}</li>
          ))}
        </ul>
      </section>

      <section className="process">
        <h2 className="h2">How it runs</h2>
        <ol>
          {PROCESS.map((p) => (
            <li key={p.n}>
              <span className="label">{p.n}</span>
              <h3>{p.title}</h3>
              <p>{p.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <Faq />

      <div className="case__cta">
        <p className="h2">Start with a call.</p>
        <BookButton className="pill pill--big" />
      </div>
    </div>
  );
}
