'use client';

import SmoothScroll from './SmoothScroll';
import Loader from './Loader';
import Cursor from './Cursor';
import Header from './Header';
import BookingModal from './BookingModal';
import ReelPlayer from './ReelPlayer';
import TextReveal from './TextReveal';

/** Persistent chrome shared by every page. */
export default function Shell({ children }) {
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
