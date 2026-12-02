'use client';

import { useMemo, useState } from 'react';

/**
 * Interactive FAQ accordion on /contact supporting Sanity FAQ categories.
 */
export default function ContactFaqSection({ faqs = [] }) {
  const categories = useMemo(() => {
    const cats = Array.from(new Set(faqs.map((f) => f.category).filter(Boolean)));
    return cats.length > 0 ? ['All', ...cats] : [];
  }, [faqs]);

  const [activeCat, setActiveCat] = useState('All');
  const [openKey, setOpenKey] = useState(null);

  const visible = useMemo(() => {
    if (activeCat === 'All') return faqs;
    return faqs.filter((f) => f.category === activeCat);
  }, [activeCat, faqs]);

  return (
    <section>
      <h2 data-split="">Frequently asked questions</h2>

      {categories.length > 0 && (
        <div className="sp-work-bar" style={{ marginTop: '24px' }}>
          <div className="sp-filters" role="tablist" aria-label="Filter FAQs by category">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={activeCat === cat}
                className={`sp-filter${activeCat === cat ? ' is-on' : ''}`}
                onClick={() => {
                  setActiveCat(cat);
                  setOpenKey(null);
                }}
              >
                <span>{cat}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div style={{ marginTop: '3vh' }}>
        {visible.map((item) => {
          const isOpen = openKey === item.q;
          return (
            <div key={item.q} className={`faq${isOpen ? ' open' : ''}`} data-managed="1">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenKey(isOpen ? null : item.q)}
              >
                <span className="faq__q-wrap">
                  {item.category && <span className="faq__cat">{item.category}</span>}
                  <span>{item.q}</span>
                </span>
              </button>
              <div style={{ maxHeight: isOpen ? '420px' : '0px' }}>
                <p>{item.a}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
