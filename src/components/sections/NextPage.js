import Link from 'next/link';

export default function NextPage() {
  return (
    <Link href="/studio" className="nextpage" data-cursor="Next">
      <span className="label">Keep scrolling to learn more</span>
      <span className="nextpage__title">About the studio <span className="arrow-diag" aria-hidden="true">↗</span></span>
    </Link>
  );
}
