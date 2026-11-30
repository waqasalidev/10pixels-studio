'use client';

import { usePathname } from 'next/navigation';
import SmoothScroll from './SmoothScroll';
import Loader from './Loader';
import Cursor from './Cursor';
import Header from './Header';
import BookingModal from './BookingModal';
import ReelPlayer from './ReelPlayer';
import TextReveal from './TextReveal';

/** Persistent chrome shared by every public page; skipped on /admin so Sanity Studio renders cleanly. */
export default function Shell({ children, footer }) {
  const pathname = usePathname();
  if (pathname?.startsWith('/admin')) {
    return <>{children}</>;
  }

  return (
    <SmoothScroll>
      <Loader />
      <Cursor />
      <Header />
      <BookingModal />
      <ReelPlayer />
      <TextReveal />
      {children}
      {footer}
    </SmoothScroll>
  );
}
