'use client';

import { useEffect } from 'react';
import { NextStudio } from 'next-sanity/studio';
import config from '../../../../sanity.config';

export default function AdminStudioPage() {
  useEffect(() => {
    document.documentElement.removeAttribute('data-loading');
  }, []);

  return (
    <div className="sp-admin" style={{ position: 'fixed', inset: 0, zIndex: 9999, overflow: 'auto', background: '#101112' }}>
      <NextStudio config={config} />
    </div>
  );
}
