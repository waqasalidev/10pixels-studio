import { revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';

/**
 * On-demand revalidation webhook for Sanity CMS.
 * Configure a Sanity webhook to POST to /api/revalidate?secret=YOUR_SECRET
 * whenever documents are created, updated, or deleted.
 */
export async function POST(request) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  const provided =
    request.nextUrl.searchParams.get('secret') ||
    request.headers.get('x-sanity-secret');

  if (!secret || provided !== secret) {
    return NextResponse.json({ message: 'Invalid secret' }, { status: 401 });
  }

  revalidateTag('cms', { expire: 0 });
  return NextResponse.json({ revalidated: true, now: Date.now() });
}
