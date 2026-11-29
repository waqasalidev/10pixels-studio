'use client';

import { useState } from 'react';
import { SITE } from '@/lib/content';

/** Newsletter sign-up. With no mailing-list service connected yet, it opens a pre-filled email. */
export default function Newsletter() {
  const [email, setEmail] = useState('');
  const [bad, setBad] = useState(false);

  const submit = (e) => {
    e.preventDefault();
    if (!/\S+@\S+\.\S+/.test(email)) return setBad(true);
    setBad(false);
    window.location.href = `mailto:${SITE.email}?subject=${encodeURIComponent('Newsletter sign-up')}&body=${encodeURIComponent('Please add me to the list: ' + email)}`;
  };

  return (
    <form className="news" onSubmit={submit} noValidate>
      <span className="label">Subscribe to our newsletter</span>
      <div className="news__row">
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" aria-label="Email address" />
        <button className="pill" type="submit">Subscribe</button>
      </div>
      {bad && <em>Enter a valid email</em>}
    </form>
  );
}
