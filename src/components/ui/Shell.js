'use client';

import { usePathname } from 'next/navigation';
import SmoothScroll from './SmoothScroll';
import Loader from './Loader';
import Cursor from './Cursor';
import Header from './Header';
import BookingModal from './BookingModal';
import ReelPlayer from './ReelPlayer';
import TextReveal from './TextReveal';

/** Persistent chrome shared by every page (bypassed on /admin Sanity Studio). */
export default function Shell({ children }) {
  const pathname = usePathname();
  if (pathname?.startsWith('/admin')) {
    return (
      <>
        <style>{'html, body { overflow: auto !important; height: 100% !important; } footer#contact { display: none !important; }'}</style>
        {children}
      </>
    );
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
    </SmoothScroll>
  );
}
