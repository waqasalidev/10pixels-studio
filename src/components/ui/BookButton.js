'use client';

import { openBooking } from '@/lib/ui';

export default function BookButton({ className = 'pill', children }) {
  return (
    <button className={className} onClick={openBooking} data-cursor="Book">
      {children || (
        <>
          <span>Book a call</span>
          <span className="arrow-diag" aria-hidden="true">↗</span>
        </>
      )}
    </button>
  );
}
