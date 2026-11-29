'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

const TARGETS = [
  '.pagehead__title',
  '.h2',
  '.contact__title',
  '.nextpage__title',
  '.stage__name',
  '.article__title',
  '.article__excerpt',
  '.shutter__hint',
  '.onset__text',
  '.service__title',
  '.service__text',
  '.value',
  '.member',
  '.award:not(.award--head)',
  '.process li',
  '.deliver li',
  '.faq__item',
  '.case__meta > div',
  '.case__next',
  '.case__cta',
  '.open',
  '.insight-back',
  '.insight-next',
  '.legal section',
  '.gear',
  '.nf-wrap h2',
  '.nf-stat',
  '.nf-cnt > div',
  '.nf-vg > div',
  '.nf-steps > div',
  '.nf-team li',
  '.nf-aw',
  '.nf-pc',
  '.nf-sv > div',
  '.nf-sv li',
  '.nf-sidel li',
  '.nf-posts li',
  '.nf-qs blockquote',
  '.nf-split > div',
  '.nf-cta',
].join(', ');

const LEFT_SET = new Set(['nf-aw', 'nf-sidel', 'nf-vg', 'deliver']);
const RIGHT_SET = new Set(['nf-qs', 'nf-posts']);
const SCALE_SET = new Set(['nf-cnt', 'nf-stat', 'nf-cta', 'case__meta', 'open']);
const FLIP_SET = new Set(['nf-team']);

const CLIP_TARGETS = [
  '.nf-art',
  '.case__hero',
  '.case__fig',
].join(', ');

const WORD_TARGETS = [
  '.nf-intro',
  '.nf-lead',
  '.pagehead__text',
  '.case__body p',
  '.insight-body p',
].join(', ');

/**
 * Scroll-triggered reveals, clip-path image animations, 3D card tilt,
 * word-by-word text motion, number count-up, and subpage scroll progress bar.
 */
export default function TextReveal() {
  const path = usePathname();
  const barRef = useRef(null);

  useEffect(() => {
    const isSubpage = path !== '/';
    if (barRef.current) {
      barRef.current.style.opacity = isSubpage ? '1' : '0';
      barRef.current.style.transform = 'scaleX(0)';
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const nodes = reduced ? [] : Array.from(document.querySelectorAll(TARGETS));
    const clips = reduced ? [] : Array.from(document.querySelectorAll(CLIP_TARGETS));
    const wordBlocks = reduced ? [] : Array.from(document.querySelectorAll(WORD_TARGETS));
    const counters = reduced ? [] : Array.from(document.querySelectorAll('.nf-cnt strong'));
    const originals = [];

    if (!reduced) {
      nodes.forEach((el, idx) => {
        el.classList.add('reveal');
        const cls = el.className || '';
        const parentCls = el.parentElement?.className || '';
        if (LEFT_SET.has(cls.split(' ')[0]) || LEFT_SET.has(parentCls.split(' ')[0])) {
          el.classList.add('anim-left');
        } else if (RIGHT_SET.has(cls.split(' ')[0]) || RIGHT_SET.has(parentCls.split(' ')[0])) {
          el.classList.add('anim-right');
        } else if (SCALE_SET.has(cls.split(' ')[0]) || SCALE_SET.has(parentCls.split(' ')[0])) {
          el.classList.add('anim-scale');
        } else if (FLIP_SET.has(parentCls.split(' ')[0])) {
          el.classList.add('anim-flip');
        } else if (el.closest('.nf-sv') && idx % 2 === 1) {
          el.classList.add('anim-right');
        } else if (el.closest('.nf-sv')) {
          el.classList.add('anim-left');
        }
      });
      clips.forEach((el) => el.classList.add('nf-clip'));

      wordBlocks.forEach((el) => {
        if (el.dataset.wmDone) return;
        const text = el.textContent || '';
        if (!text.trim()) return;
        originals.push([el, el.innerHTML]);
        el.dataset.wmDone = '1';
        el.classList.add('wm-block');
        const words = text.trim().split(/\s+/);
        el.innerHTML = words
          .map((w, i) => `<span class="wm-w" style="--wi:${Math.min(i, 36)}">${w}</span>`)
          .join('');
      });
    }

    const animateCounter = (el) => {
      const raw = el.textContent || '';
      const match = raw.match(/^(\d+)(.*)$/);
      if (!match) return;
      const end = parseInt(match[1], 10);
      const suffix = match[2] || '';
      const start = performance.now();
      const dur = 850;
      const step = (now) => {
        const t = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = `${Math.round(end * eased)}${suffix}`;
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    const nodeSet = new Set(nodes);
    const clipSet = new Set(clips);
    const wordSet = new Set(wordBlocks);
    const counterSet = new Set(counters);

    let io = null;
    const revealVisible = () => {
      const vh = window.innerHeight || 900;
      const limit = vh + 200;
      nodes.forEach((el) => {
        if (!el.classList.contains('is-in') && el.getBoundingClientRect().top <= limit) {
          el.classList.add('is-in');
          io?.unobserve(el);
        }
      });
      clips.forEach((el) => {
        if (!el.classList.contains('is-in') && el.getBoundingClientRect().top <= limit) {
          el.classList.add('is-in');
          io?.unobserve(el);
        }
      });
      wordBlocks.forEach((el) => {
        if (!el.classList.contains('is-in') && el.getBoundingClientRect().top <= limit) {
          el.classList.add('is-in');
          io?.unobserve(el);
        }
      });
      counters.forEach((el) => {
        if (!el.dataset.counted && el.getBoundingClientRect().top <= limit) {
          el.dataset.counted = '1';
          animateCounter(el);
          io?.unobserve(el);
        }
      });
    };

    if (!reduced && (nodes.length || clips.length || wordBlocks.length || counters.length)) {
      io = new IntersectionObserver(
        (entries) => {
          let stagger = 0;
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            const el = entry.target;
            io.unobserve(el);
            if (nodeSet.has(el)) {
              el.style.transitionDelay = `${Math.min(stagger * 40, 160)}ms`;
              el.classList.add('is-in');
              stagger += 1;
            } else if (clipSet.has(el) || wordSet.has(el)) {
              el.classList.add('is-in');
            } else if (counterSet.has(el) && !el.dataset.counted) {
              el.dataset.counted = '1';
              animateCounter(el);
            }
          }
        },
        { rootMargin: '200px 0px 200px 0px', threshold: 0 }
      );
      nodes.forEach((el) => io.observe(el));
      clips.forEach((el) => io.observe(el));
      wordBlocks.forEach((el) => io.observe(el));
      counters.forEach((el) => io.observe(el));
    }

    const t1 = !reduced ? setTimeout(revealVisible, 60) : 0;
    const t2 = !reduced ? setTimeout(revealVisible, 360) : 0;

    let onScroll = null;
    if (isSubpage) {
      let barRaf = 0;
      onScroll = () => {
        if (barRaf) return;
        barRaf = requestAnimationFrame(() => {
          barRaf = 0;
          if (!barRef.current) return;
          const max = document.documentElement.scrollHeight - window.innerHeight;
          const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
          barRef.current.style.transform = `scaleX(${p})`;
        });
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }

    // Subtle 3D tilt on .nf-pc cards (cache rect on pointerenter to avoid layout thrashing)
    const cards = reduced ? [] : Array.from(document.querySelectorAll('.nf-pc'));
    const cleanTilts = cards.map((card) => {
      const art = card.querySelector('.nf-art');
      if (!art) return () => {};
      let rect = null;
      const onEnter = () => { rect = art.getBoundingClientRect(); };
      const onMove = (e) => {
        if (!rect) rect = art.getBoundingClientRect();
        const rx = ((e.clientY - rect.top) / rect.height - 0.5) * -7;
        const ry = ((e.clientX - rect.left) / rect.width - 0.5) * 7;
        art.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
        art.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
      };
      const onLeave = () => {
        rect = null;
        art.style.setProperty('--rx', '0deg');
        art.style.setProperty('--ry', '0deg');
      };
      card.addEventListener('pointerenter', onEnter, { passive: true });
      card.addEventListener('pointermove', onMove, { passive: true });
      card.addEventListener('pointerleave', onLeave);
      return () => {
        card.removeEventListener('pointerenter', onEnter);
        card.removeEventListener('pointermove', onMove);
        card.removeEventListener('pointerleave', onLeave);
      };
    });

    return () => {
      if (t1) clearTimeout(t1);
      if (t2) clearTimeout(t2);
      if (io) io.disconnect();
      if (onScroll) window.removeEventListener('scroll', onScroll);
      cleanTilts.forEach((fn) => fn());
      originals.forEach(([el, html]) => {
        el.innerHTML = html;
        delete el.dataset.wmDone;
        el.classList.remove('wm-block', 'is-in');
      });
    };
  }, [path]);

  return <div ref={barRef} className="nf-bar" aria-hidden="true" />;
}
