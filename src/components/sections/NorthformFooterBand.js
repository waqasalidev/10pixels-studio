'use client';

import { useState } from 'react';
import { SITE, SERVICES, BUDGETS } from '@/lib/content';
import { openBooking } from '@/lib/ui';
import { audio } from '@/lib/audio';

export function TagMarquee() {
  const items = ['Inspire', 'Innovate', 'Impact'];
  const repeated = [...items, ...items, ...items, ...items, ...items, ...items];
  return (
    <div className="nf-marq nf-tag" aria-hidden="true">
      <div>
        {repeated.map((word, idx) => (
          <span key={idx}>{word}</span>
        ))}
      </div>
    </div>
  );
}

export function InquirySection({ first = false, heading = 'Let’s build something great.', sub = 'Tell us about your project. We usually reply within one business day.' }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [service, setService] = useState(SERVICES[0]?.title || 'Portrait & fashion');
  const [budget, setBudget] = useState(BUDGETS[0] || 'Under 500');
  const [details, setDetails] = useState('');
  const [status, setStatus] = useState('');
  const [invalid, setInvalid] = useState({});

  const onSubmit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!name.trim()) errs.name = true;
    if (!email.includes('@')) errs.email = true;
    if (details.trim().length < 20) errs.details = true;
    setInvalid(errs);
    if (Object.keys(errs).length) {
      audio.tick(420, 0.04);
      setStatus('Please complete your name, a valid email, and at least 20 characters of project details.');
      return;
    }
    audio.chime?.();
    setStatus(`Thanks, ${name.trim()} — your inquiry for ${service} has been noted. We will reply within one business day.`);
    setName('');
    setEmail('');
    setDetails('');
  };

  return (
    <section className={`nf-wrap nf-fsec${first ? ' first' : ''}`} id="start">
      <h2 className="nf-fh">{heading}</h2>
      <p className="nf-m">{sub}</p>
      <form className="nf-cf" onSubmit={onSubmit} noValidate>
        <label>
          Name
          <input
            required
            autoComplete="name"
            placeholder="Enter your name"
            value={name}
            aria-invalid={invalid.name ? 'true' : undefined}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <label>
          Email
          <input
            type="email"
            required
            autoComplete="email"
            placeholder="Enter a valid email"
            value={email}
            aria-invalid={invalid.email ? 'true' : undefined}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <label>
          Service
          <select value={service} onChange={(e) => setService(e.target.value)}>
            {SERVICES.map((s) => (
              <option key={s.slug} value={s.title}>{s.title}</option>
            ))}
            <option value="Something else">Something else</option>
          </select>
        </label>
        <label>
          Budget
          <select value={budget} onChange={(e) => setBudget(e.target.value)}>
            {BUDGETS.map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
        </label>
        <label className="full">
          Project details
          <textarea
            rows={4}
            minLength={20}
            required
            placeholder="Minimum 20 characters"
            value={details}
            aria-invalid={invalid.details ? 'true' : undefined}
            onChange={(e) => setDetails(e.target.value)}
          />
        </label>
        <div className="full nf-act">
          <button className="nf-send" type="submit">Send inquiry</button>
          <span className="nf-m">or</span>
          <button
            type="button"
            className="nf-ul"
            style={{ background: 'none', border: 0, color: 'inherit', font: 'inherit', cursor: 'pointer' }}
            onClick={openBooking}
          >
            Book a 30-minute call
          </button>
        </div>
        {status && <p className="nf-ok full pop" role="status">{status}</p>}
        <p className="nf-m full">
          Prefer email? <a className="nf-ul" href={`mailto:${SITE.email}`}>{SITE.email}</a>
        </p>
      </form>
    </section>
  );
}
