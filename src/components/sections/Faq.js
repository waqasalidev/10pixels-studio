'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FAQ } from '@/lib/content';
import { audio } from '@/lib/audio';

gsap.registerPlugin(ScrollTrigger);

export default function Faq() {
  const root = useRef(null);
  const [openIndex, setOpenIndex] = useState(0);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.faq__item', {
        y: 28,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: root.current,
          start: 'top 82%',
          once: true,
        },
      });
    }, root);
    return () => ctx.revert();
  }, []);

  const toggle = (idx, e) => {
    const next = openIndex === idx ? -1 : idx;
    setOpenIndex(next);
    audio.tick(next === -1 ? 640 : 880, 0.04);
    if (next !== -1) {
      e.currentTarget.closest('.faq__item')?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    }
  };

  return (
    <section ref={root} id="faq" className="faq">
      <h2 className="h2 faq__title">Questions</h2>
      <div className="faq__list">
        {FAQ.map((f, i) => {
          const isOpen = openIndex === i;
          return (
            <div key={f.q} className={`faq__item${isOpen ? ' is-open' : ''}`}>
              <button
                type="button"
                className="faq__trigger"
                aria-expanded={isOpen}
                onClick={(e) => toggle(i, e)}
              >
                <span>{f.q}</span>
                <span className="faq__icon" aria-hidden="true">+</span>
              </button>
              <div className="faq__body" aria-hidden={!isOpen}>
                <div className="faq__body-inner">
                  <p>{f.a}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
