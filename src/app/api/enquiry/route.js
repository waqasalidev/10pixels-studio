import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Contact enquiry handler.
 * Validates input server-side and sends via Hostinger SMTP when SMTP_USER and SMTP_PASS are set.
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

  const smtpHost = process.env.SMTP_HOST || 'smtp.hostinger.com';
  const smtpPort = Number(process.env.SMTP_PORT || 465);
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  const toEmail = process.env.CONTACT_TO_EMAIL || smtpUser || 'info@10pixels.studio';
  const fromEmail = process.env.CONTACT_FROM_EMAIL || (smtpUser ? `10PIXELS <${smtpUser}>` : '10PIXELS <info@10pixels.studio>');

  if (smtpUser && smtpPass) {
    try {
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });

      await transporter.sendMail({
        from: fromEmail,
        to: toEmail,
        replyTo: email,
        subject: `New Studio Enquiry: ${type || 'General'} — ${name}`,
        text: [
          `Name: ${name}`,
          `Email: ${email}`,
          `Service: ${type || 'Not specified'}`,
          ...(budget ? [`Budget: ${budget}`] : []),
          '',
          'Message:',
          msg,
        ].join('\n'),
      });

      return NextResponse.json({ ok: true, delivered: true });
    } catch (err) {
      console.error('SMTP send error:', err);
      return NextResponse.json(
        { error: 'Failed to send email. Please try again later.' },
        { status: 502 }
      );
    }
  }

  return NextResponse.json({ ok: true, delivered: false });
}
