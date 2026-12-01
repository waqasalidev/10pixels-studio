'use client';

import { useEffect, useRef, useState } from 'react';
import { SITE, SHOOT_TYPES } from '@/lib/content';
import { openBooking } from '@/lib/ui';
import { audio } from '@/lib/audio';

function CustomSelect({ label, value, placeholder, options, onChange, error }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e) => {
      if (wrap.current && !wrap.current.contains(e.target)) setOpen(false);
    };
    const onEsc = (e) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('pointerdown', onDoc);
    window.addEventListener('keydown', onEsc);
    return () => {
      window.removeEventListener('pointerdown', onDoc);
      window.removeEventListener('keydown', onEsc);
    };
  }, [open]);

  return (
    <div ref={wrap} className="field">
      <span className="label">{label}</span>
      <div className={`cselect${open ? ' is-open' : ''}`}>
        <button
          type="button"
          className={`cselect__btn${value ? ' has-val' : ''}`}
          aria-expanded={open}
          aria-haspopup="listbox"
          onClick={() => { setOpen((o) => !o); audio.tick(820, 0.025); }}
        >
          <span>{value || placeholder}</span>
          <span className="cselect__chev" aria-hidden="true">▾</span>
        </button>
        {open && (
          <ul className="cselect__menu" role="listbox" data-lenis-prevent>
            {options.map((opt) => (
              <li key={opt}>
                <button
                  type="button"
                  role="option"
                  aria-selected={value === opt}
                  className={`cselect__opt${value === opt ? ' is-on' : ''}`}
                  onClick={() => {
                    onChange(opt);
                    setOpen(false);
                    audio.tick(980, 0.03);
                  }}
                >
                  <span>{opt}</span>
                  {value === opt && <span aria-hidden="true">✓</span>}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {error && <em>{error}</em>}
    </div>
  );
}

/**
 * Enquiry form. There is no backend, so a valid form opens a pre-filled email.
 * Swap send() for a fetch() to your form service when you have one.
 */
export default function EnquiryForm() {
  const [f, setF] = useState({ name: '', email: '', type: '', otherService: '', msg: '' });
  const [err, setErr] = useState({});
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const setVal = (k) => (val) => setF((prev) => ({
    ...prev,
    [k]: val,
    ...(k === 'type' && val !== 'Other' ? { otherService: '' } : {}),
  }));

  const send = async (e) => {
    e.preventDefault();
    const x = {};
    if (!f.name.trim()) x.name = 'Please enter your name';
    if (!/\S+@\S+\.\S+/.test(f.email)) x.email = 'Enter a valid email';
    if (!f.type) x.type = 'Choose a service';
    if (f.type === 'Other' && !f.otherService.trim()) x.otherService = 'Please describe the service you need';
    if (!f.msg.trim()) x.msg = 'Please enter a message';
    setErr(x);
    if (Object.keys(x).length) return;

    const service = f.type === 'Other' ? `Other: ${f.otherService.trim()}` : f.type;

    setSending(true);
    try {
      const res = await fetch('/api/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: f.name, email: f.email, type: service, msg: f.msg }),
      });
      const data = await res.json();
      if (res.ok && data.delivered) {
        setSent('api');
        setErr({});
        setF({ name: '', email: '', type: '', otherService: '', msg: '' });
        return;
      }
    } catch {
      // Fall back to mailto when email delivery is not configured
    } finally {
      setSending(false);
    }

    const body = `Name: ${f.name}\nEmail: ${f.email}\nService: ${service}\n\n${f.msg}`;
    window.location.href = `mailto:${SITE.email}?subject=${encodeURIComponent('Enquiry: ' + service)}&body=${encodeURIComponent(body)}`;
    setSent('mailto');
  };

  return (
    <form className="enq" onSubmit={send} noValidate>
      <div className="enq__row">
        <label className="field"><span className="label">Your name</span>
          <input value={f.name} onChange={set('name')} placeholder="Enter your name" />
          {err.name && <em>{err.name}</em>}</label>
        <label className="field"><span className="label">Email</span>
          <input type="email" value={f.email} onChange={set('email')} placeholder="you@example.com" />
          {err.email && <em>{err.email}</em>}</label>
      </div>
      <div className={`enq__row${f.type !== 'Other' ? ' enq__row--single' : ''}`}>
        <CustomSelect
          label="Services"
          value={f.type}
          placeholder="Select one"
          options={SHOOT_TYPES}
          onChange={setVal('type')}
          error={err.type}
        />
        {f.type === 'Other' && (
          <label className="field">
            <span className="label">Specify your service</span>
            <input
              value={f.otherService}
              onChange={set('otherService')}
              placeholder="Describe the service you need"
            />
            {err.otherService && <em>{err.otherService}</em>}
          </label>
        )}
      </div>
      <label className="field"><span className="label">About the project</span>
        <textarea rows={4} value={f.msg} onChange={set('msg')} placeholder="Tell us what you want to shoot, where it will be used and when." />
        {err.msg && <em>{err.msg}</em>}</label>
      <div className="enq__actions">
        <button className="pill pill--big" type="submit" disabled={sending}>
          {sending ? 'Sending…' : 'Send enquiry'} <span className="arrow-diag" aria-hidden="true">↗</span>
        </button>
        <span className="label">or</span>
        <button className="pill pill--ghost pill--big" type="button" onClick={openBooking}>Book a 30-minute call</button>
      </div>
      {sent === 'api' && (
        <p className="enq__done">We receive your message, contact you soon.</p>
      )}
      {sent === 'mailto' && (
        <p className="enq__done">Your email app should have opened with the enquiry. Send it and we will reply with dates.</p>
      )}
      <p className="label">Prefer email? <a href={`mailto:${SITE.email}`}>{SITE.email}</a></p>
    </form>
  );
}
