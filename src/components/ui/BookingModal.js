'use client';

import { useEffect, useMemo, useState } from 'react';
import { SITE } from '@/lib/content';
import { audio } from '@/lib/audio';

const SLOTS = Array.from({ length: 15 }, (_, i) => 10 * 60 + i * 30); // 10:00 to 17:00

const fmt = (m, h24) => {
  const h = Math.floor(m / 60), mm = String(m % 60).padStart(2, '0');
  if (h24) return `${String(h).padStart(2, '0')}:${mm}`;
  return `${((h + 11) % 12) + 1}:${mm} ${h < 12 ? 'AM' : 'PM'}`;
};

/**
 * 30-minute call scheduler. There is no booking backend, so "Request this time"
 * opens a pre-filled email. Swap submit() for Cal.com / Calendly when ready.
 */
export default function BookingModal() {
  const [open, setOpen] = useState(false);
  const [h24, setH24] = useState(false);
  const [day, setDay] = useState(0);
  const [slot, setSlot] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', note: '' });
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  const days = useMemo(() => {
    const out = [];
    const d = new Date();
    while (out.length < 7) {
      d.setDate(d.getDate() + 1);
      if (d.getDay() !== 0 && d.getDay() !== 6) out.push(new Date(d));
    }
    return out;
  }, []);

  useEffect(() => {
    const show = () => { setOpen(true); setSent(false); audio.whoosh(true); };
    window.addEventListener('tp:book', show);
    return () => window.removeEventListener('tp:book', show);
  }, []);

  useEffect(() => {
    if (!open) return;
    window.__lenis?.stop();
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', esc);
    return () => {
      window.removeEventListener('keydown', esc);
      if (document.documentElement.dataset.loading !== '1') window.__lenis?.start();
    };
  }, [open]);

  if (!open) return null;
  const valid = slot !== null && form.name.trim() && /\S+@\S+\.\S+/.test(form.email);

  const submit = async (e) => {
    e.preventDefault();
    if (!valid || sending) return;
    const when = `${days[day].toDateString()} at ${fmt(slot, true)} (${Intl.DateTimeFormat().resolvedOptions().timeZone})`;
    const msg = `30-minute call requested for: ${when}.${form.note.trim() ? `\n\nProject note:\n${form.note.trim()}` : ''}`;

    setSending(true);
    try {
      const res = await fetch('/api/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          type: '30-minute call request',
          msg,
        }),
      });
      const data = await res.json();
      if (res.ok && data.delivered) {
        setSent('api');
        setForm({ name: '', email: '', note: '' });
        return;
      }
    } catch {
      // Fall back to mailto when email delivery is not configured
    } finally {
      setSending(false);
    }

    const body = `Hi,\n\nI'd like a 30-minute call: ${when}.\n\nName: ${form.name}\nEmail: ${form.email}\n\n${form.note}`;
    window.location.href = `mailto:${SITE.email}?subject=${encodeURIComponent('Call request: ' + form.name)}&body=${encodeURIComponent(body)}`;
    setSent('mailto');
  };

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label="Book a call" data-lenis-prevent onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
      <div className="modal__panel" data-lenis-prevent>
        <button type="button" className="modal__close label" onClick={() => setOpen(false)}>Close ✕</button>
        {sent ? (
          <div className="modal__done">
            <h2 className="h2">{sent === 'api' ? 'Request sent.' : 'Almost there.'}</h2>
            <p>
              {sent === 'api'
                ? `Your call request has been sent to ${SITE.email}. We will confirm the time shortly.`
                : 'Your email app should have opened with the request. Send it and we will confirm the time.'}
            </p>
          </div>
        ) : (
          <form onSubmit={submit}>
            <h2 className="modal__title">Let’s start with your idea?</h2>
            <p className="modal__sub">Pick a time for a 30-minute call.</p>

            <div className="modal__row">
              <div className="chips" role="tablist">
                {days.map((d, i) => (
                  <button type="button" key={i} className={`chip${day === i ? ' is-on' : ''}`} onClick={() => setDay(i)}>
                    <span className="label">{d.toLocaleDateString([], { weekday: 'short' })}</span>
                    <b>{d.getDate()}</b>
                  </button>
                ))}
              </div>
              <div className="seg">
                <button type="button" className={!h24 ? 'is-on' : ''} onClick={() => setH24(false)}>12h</button>
                <button type="button" className={h24 ? 'is-on' : ''} onClick={() => setH24(true)}>24h</button>
              </div>
            </div>

            <div className="slots">
              {SLOTS.map((m) => (
                <button type="button" key={m} className={`slot${slot === m ? ' is-on' : ''}`} onClick={() => setSlot(m)}>
                  {fmt(m, h24)}
                </button>
              ))}
            </div>

            <div className="fields">
              <input placeholder="Your name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              <textarea rows={3} placeholder="Tell us about the project (optional)" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
            </div>
            <button className="pill pill--big" disabled={!valid || sending}>
              {sending ? 'Sending…' : 'Request this time'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
