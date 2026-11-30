'use client';

import { NextStudio } from 'next-sanity/studio';
import config from '../../../../sanity.config';

export default function AdminStudioPage() {
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1, overflow: 'auto', background: '#101112' }}>
      <NextStudio config={config} />
    </div>
  );
}
