'use client';

import { useEffect, useState } from 'react';
import { SITE, SHOOT_TYPES } from '@/lib/content';
import { audio } from '@/lib/audio';
import CustomSelect from '@/components/ui/CustomSelect';

const INITIAL = { name: '', email: '', service: '', otherService: '', msg: '' };

/**
 * Appointment booking modal.
 * Sends appointment enquiries via /api/enquiry with mailto fallback.
 */
export default function BookingModal() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(INITIAL);
  const [err, setErr] = useState({});
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  const set = (k) => (e) => setForm((prev) => ({ ...prev, [k]: e.target.value }));
  const setVal = (k) => (val) =>
    setForm((prev) => ({
      ...prev,
      [k]: val,
      ...(k === 'service' && val !== 'Other' ? { otherService: '' } : {}),
    }));

  useEffect(() => {
    const show = () => {
      setOpen(true);
      setSent(false);
      setErr({});
      audio.whoosh(true);
    };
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

  const submit = async (e) => {
    e.preventDefault();
    if (sending) return;

    const x = {};
    if (!form.name.trim()) x.name = 'Please enter your name';
    if (!/\S+@\S+\.\S+/.test(form.email)) x.email = 'Enter a valid email';
    if (!form.service) x.service = 'Choose a service';
    if (form.service === 'Other' && !form.otherService.trim()) {
      x.otherService = 'Please describe the service you need';
    }
    if (!form.msg.trim()) x.msg = 'Please enter a message';
    setErr(x);
    if (Object.keys(x).length) return;

    const chosenService =
      form.service === 'Other' ? `Other: ${form.otherService.trim()}` : form.service;

    setSending(true);
    try {
      const res = await fetch('/api/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          type: `Appointment — ${chosenService}`,
          msg: form.msg,
        }),
      });
      const data = await res.json();
      if (res.ok && data.delivered) {
        setSent('api');
        setErr({});
        setForm(INITIAL);
        return;
      }
    } catch {
      // Fall back to mailto when email delivery is not configured
    } finally {
      setSending(false);
    }

    const body = `Name: ${form.name}\nEmail: ${form.email}\nService: ${chosenService}\n\n${form.msg}`;
    window.location.href = `mailto:${SITE.email}?subject=${encodeURIComponent(
      'Appointment: ' + chosenService
    )}&body=${encodeURIComponent(body)}`;
    setSent('mailto');
  };

  return (
    <div
      className="modal"
      role="dialog"
      aria-modal="true"
      aria-label="Book an appointment"
      data-lenis-prevent
      onClick={(e) => e.target === e.currentTarget && setOpen(false)}
    >
      <div className="modal__panel modal__panel--appt" data-lenis-prevent>
        <button type="button" className="modal__close label" onClick={() => setOpen(false)}>
          Close ✕
        </button>
        {sent ? (
          <div className="modal__done">
            <span className="modal__kicker">Appointment</span>
            <h2 className="h2">{sent === 'api' ? 'Request received.' : 'Almost there.'}</h2>
            <p>
              {sent === 'api'
                ? 'We receive your message, contact you soon.'
                : 'Your email app should have opened with the request. Send it and we will reply shortly.'}
            </p>
          </div>
        ) : (
          <form className="enq" onSubmit={submit} noValidate>
            <div className="modal__head">
              <span className="modal__kicker">10PIXELS Studio</span>
              <h2 className="modal__title">Book an appointment</h2>
              <p className="modal__sub">Share your project details and we will get back to you shortly.</p>
            </div>

            <div className="enq__row">
              <label className="field">
                <span className="label">Your name</span>
                <input
                  value={form.name}
                  onChange={set('name')}
                  placeholder="Enter your name"
                />
                {err.name && <em>{err.name}</em>}
              </label>
              <label className="field">
                <span className="label">Email</span>
                <input
                  type="email"
                  value={form.email}
                  onChange={set('email')}
                  placeholder="you@example.com"
                />
                {err.email && <em>{err.email}</em>}
              </label>
            </div>

            <div className={`enq__row${form.service !== 'Other' ? ' enq__row--single' : ''}`}>
              <CustomSelect
                label="Services"
                value={form.service}
                placeholder="Select a service"
                options={SHOOT_TYPES}
                onChange={setVal('service')}
                error={err.service}
              />
              {form.service === 'Other' && (
                <label className="field">
                  <span className="label">Specify your service</span>
                  <input
                    value={form.otherService}
                    onChange={set('otherService')}
                    placeholder="Describe the service you need"
                  />
                  {err.otherService && <em>{err.otherService}</em>}
                </label>
              )}
            </div>

            <label className="field">
              <span className="label">Message</span>
              <textarea
                rows={3}
                value={form.msg}
                onChange={set('msg')}
                placeholder="Tell us about your project, timeline, and goals."
              />
              {err.msg && <em>{err.msg}</em>}
            </label>

            <div className="modal__actions">
              <button className="pill pill--big" type="submit" disabled={sending}>
                {sending ? 'Sending…' : 'Book appointment'}{' '}
                <span className="arrow-diag" aria-hidden="true">↗</span>
              </button>
              <span className="label">
                Or email <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
              </span>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
