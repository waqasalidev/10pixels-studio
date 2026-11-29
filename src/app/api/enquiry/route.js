import { NextResponse } from 'next/server';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Contact enquiry handler.
 * Validates input server-side and forwards to Resend when RESEND_API_KEY is set.
 */
export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  // Honeypot field to silently drop bot submissions
  if (body?.company) {
    return NextResponse.json({ ok: true });
  }

  const name = String(body?.name || '').trim();
  const email = String(body?.email || '').trim();
  const type = String(body?.type || '').trim();
  const budget = String(body?.budget || '').trim();
  const msg = String(body?.msg || '').trim();

  if (!name || !EMAIL_RE.test(email) || !msg) {
    return NextResponse.json(
      { error: 'Name, valid email, and message are required.' },
      { status: 400 }
    );
  }

  const resendKey = process.env.RESEND_API_KEY;
  const toEmail = process.env.CONTACT_TO_EMAIL;
  const fromEmail = process.env.CONTACT_FROM_EMAIL || '10PIXELS <onboarding@resend.dev>';

  if (resendKey && toEmail) {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: email,
        subject: `New Studio Enquiry: ${type || 'General'} — ${name}`,
        text: [
          `Name: ${name}`,
          `Email: ${email}`,
          `Shoot Type: ${type || 'Not specified'}`,
          `Budget: ${budget || 'Not specified'}`,
          '',
          'Message:',
          msg,
        ].join('\n'),
      }),
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: 'Failed to send email. Please try again later.' },
        { status: 502 }
      );
    }
  }

  return NextResponse.json({ ok: true, delivered: Boolean(resendKey && toEmail) });
}
