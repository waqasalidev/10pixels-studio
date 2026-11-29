'use client';

import { useEffect, useRef, useState } from 'react';
import { SITE, SHOOT_TYPES, BUDGETS } from '@/lib/content';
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
  const [f, setF] = useState({ name: '', email: '', type: '', budget: '', msg: '' });
  const [err, setErr] = useState({});
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const setVal = (k) => (val) => setF((prev) => ({ ...prev, [k]: val }));

  const send = async (e) => {
    e.preventDefault();
    const x = {};
    if (!f.name.trim()) x.name = 'Please enter your name';
    if (!/\S+@\S+\.\S+/.test(f.email)) x.email = 'Enter a valid email';
    if (!f.type) x.type = 'Choose a type of shoot';
    if (!f.budget) x.budget = 'Choose a budget range';
    if (f.msg.trim().length < 20) x.msg = 'Minimum 20 characters';
    setErr(x);
    if (Object.keys(x).length) return;

    setSending(true);
    try {
      const res = await fetch('/api/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(f),
      });
      const data = await res.json();
      if (res.ok && data.delivered) {
        setSent(true);
        setF({ name: '', email: '', type: '', budget: '', msg: '' });
        return;
      }
    } catch {
      // Fall back to mailto when email delivery is not configured
    } finally {
      setSending(false);
    }

    const body = `Name: ${f.name}\nEmail: ${f.email}\nShoot: ${f.type}\nBudget (${SITE.currency}): ${f.budget}\n\n${f.msg}`;
    window.location.href = `mailto:${SITE.email}?subject=${encodeURIComponent('Enquiry: ' + f.type)}&body=${encodeURIComponent(body)}`;
    setSent(true);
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
      <div className="enq__row">
        <CustomSelect
          label="Type of shoot"
          value={f.type}
          placeholder="Select one"
          options={SHOOT_TYPES}
          onChange={setVal('type')}
          error={err.type}
        />
        <CustomSelect
          label={`Budget (${SITE.currency})`}
          value={f.budget}
          placeholder="Select a range"
          options={BUDGETS}
          onChange={setVal('budget')}
          error={err.budget}
        />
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
      {sent && <p className="enq__done">Your email app should have opened with the enquiry. Send it and we will reply with dates.</p>}
      <p className="label">Prefer email? <a href={`mailto:${SITE.email}`}>{SITE.email}</a></p>
    </form>
  );
}
