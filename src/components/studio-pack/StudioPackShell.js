'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import '@/styles/studio-pack.css';

gsap.registerPlugin(ScrollTrigger);

/**
 * Isolated runtime for the uploaded Studio pack pages (/work, /services, /about, /contact).
 * Runs split-text reveals, WebGL shader hero, SVG displacement, card 3D tilt,
 * counters, accordion strips, draggable team, testimonials, FAQ, and form validation.
 */
export default function StudioPackShell({ children }) {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const $ = (s, c = root) => c.querySelector(s);
    const $$ = (s, c = root) => [...c.querySelectorAll(s)];
    const cleanups = [];

    // Split text
    const originals = [];
    $$('[data-split]').forEach((el) => {
      originals.push([el, el.innerHTML]);
      el.innerHTML = el.textContent
        .split(' ')
        .map((w, i) => `<span class="sp"><i style="transition-delay:${i * 0.06}s">${w}</i></span>`)
        .join(' ');
    });

    // Intersection reveals + immediate hero trigger
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.02, rootMargin: '0px 0px -20px 0px' }
    );
    $$('[data-split], .rv, .clip').forEach((e) => io.observe(e));
    const heroRaf = requestAnimationFrame(() => {
      $$('.hero [data-split], .hero .rv').forEach((e) => e.classList.add('in'));
    });
    const fallbackTimer = setTimeout(() => {
      $$('[data-split], .rv, .clip').forEach((e) => e.classList.add('in'));
    }, 3500);
    cleanups.push(() => {
      cancelAnimationFrame(heroRaf);
      clearTimeout(fallbackTimer);
      io.disconnect();
    });

    // Parallax [data-px]
    const px = $$('[data-px]');
    if (px.length) {
      const onPx = () => {
        px.forEach((e) => {
          const r = e.getBoundingClientRect();
          e.style.transform = `translateY(${(r.top - window.innerHeight / 2) * (Number(e.dataset.px) || 0.1)}px)`;
        });
      };
      window.addEventListener('scroll', onPx, { passive: true });
      cleanups.push(() => window.removeEventListener('scroll', onPx));
    }

    // SVG displacement hover on project thumbs
    const dm = $('#sp-dm', root) || document.getElementById('sp-dm');
    const turb = $('#sp-tb', root) || document.getElementById('sp-tb');
    if (dm && turb) {
      $$('.card').forEach((c) => {
        let a = 0;
        let to = 0;
        let raf = 0;
        const tick = () => {
          a += (to - a) * 0.08;
          dm.setAttribute('scale', (a * 70).toFixed(2));
          turb.setAttribute('baseFrequency', (0.004 + a * 0.012).toFixed(4));
          if (c.matches(':hover') || a > 0.01) {
            raf = requestAnimationFrame(tick);
          } else {
            raf = 0;
            dm.setAttribute('scale', '0');
            turb.setAttribute('baseFrequency', '0.004');
          }
        };
        const enter = () => {
          to = 1;
          if (!raf) raf = requestAnimationFrame(tick);
        };
        const leave = () => {
          to = 0;
        };
        c.addEventListener('mouseenter', enter);
        c.addEventListener('mouseleave', leave);
        cleanups.push(() => {
          if (raf) cancelAnimationFrame(raf);
          c.removeEventListener('mouseenter', enter);
          c.removeEventListener('mouseleave', leave);
        });
      });
    }

    // 3D tilt on cards
    $$('.thumb').forEach((t) => {
      const mv = (e) => {
        const r = t.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        t.style.transform = `perspective(800px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg)`;
      };
      const lv = () => {
        t.style.transform = '';
      };
      t.addEventListener('mousemove', mv);
      t.addEventListener('mouseleave', lv);
      cleanups.push(() => {
        t.removeEventListener('mousemove', mv);
        t.removeEventListener('mouseleave', lv);
      });
    });

    // Counters
    $$('[data-count]').forEach((e) => {
      const n = +e.dataset.count;
      const cio = new IntersectionObserver((es, o) => {
        if (es[0].isIntersecting) {
          o.disconnect();
          const s = performance.now();
          const f = (t) => {
            const p = Math.min((t - s) / 1800, 1);
            e.textContent = Math.round(n * (1 - Math.pow(1 - p, 3))) + '+';
            if (p < 1) requestAnimationFrame(f);
          };
          requestAnimationFrame(f);
        }
      });
      cio.observe(e);
      cleanups.push(() => cio.disconnect());
    });

    // Strips accordion (hover + pointer drag)
    const sb = $('.strips');
    if (sb) {
      let dn = 0;
      let last = -1;
      const st = [...sb.children];
      const pick = (e) => {
        const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('.strip');
        if (!el) return;
        const i = st.indexOf(el);
        if (i !== -1 && i !== last) {
          last = i;
          st.forEach((x) => x.classList.remove('act'));
          el.classList.add('act');
        }
      };
      const pd = (e) => { dn = 1; last = -1; pick(e); };
      const pu = () => { dn = 0; };
      const pm = (e) => { if (dn) pick(e); };
      sb.addEventListener('pointerdown', pd);
      window.addEventListener('pointerup', pu);
      sb.addEventListener('pointermove', pm);
      cleanups.push(() => {
        sb.removeEventListener('pointerdown', pd);
        window.removeEventListener('pointerup', pu);
        sb.removeEventListener('pointermove', pm);
      });
      st.forEach((s) => {
        const enter = () => {
          st.forEach((x) => x.classList.remove('act'));
          s.classList.add('act');
        };
        s.addEventListener('mouseenter', enter);
        cleanups.push(() => s.removeEventListener('mouseenter', enter));
      });
    }

    // Drag scroll team
    const tm = $('.team');
    if (tm) {
      let d = 0, sx = 0, sl = 0;
      const md = (e) => { d = 1; sx = e.pageX; sl = tm.scrollLeft; tm.style.cursor = 'grabbing'; };
      const mu = () => { d = 0; tm.style.cursor = ''; };
      const mm = (e) => { if (d) tm.scrollLeft = sl - (e.pageX - sx) * 1.4; };
      tm.addEventListener('mousedown', md);
      window.addEventListener('mouseup', mu);
      tm.addEventListener('mousemove', mm);
      cleanups.push(() => {
        tm.removeEventListener('mousedown', md);
        window.removeEventListener('mouseup', mu);
        tm.removeEventListener('mousemove', mm);
      });
      $$('.mem', tm).forEach((x) => {
        const me = () => {
          const idn = $('#idn');
          if (idn) idn.textContent = 'FOCUS LOCKED // ' + x.dataset.n;
        };
        x.addEventListener('mouseenter', me);
        cleanups.push(() => x.removeEventListener('mouseenter', me));
      });
    }

    // Testimonials
    const ts = $$('.t'), tb = $$('.tabs button');
    if (ts.length) {
      let ti = 0;
      const go = (i) => {
        ti = i;
        ts.forEach((e, j) => e.classList.toggle('on', j === i));
        tb.forEach((e, j) => e.classList.toggle('on', j === i));
      };
      tb.forEach((b, i) => { b.onclick = () => go(i); });
      go(0);
      const id = setInterval(() => go((ti + 1) % ts.length), 6000);
      cleanups.push(() => clearInterval(id));
    }

    // FAQ accordion
    $$('.faq').forEach((f) => {
      if (f.dataset.managed === '1') return;
      const btn = f.firstElementChild;
      if (!btn) return;
      const onClick = () => {
        const d = f.lastElementChild;
        const o = f.classList.toggle('open');
        if (d) d.style.maxHeight = o ? d.scrollHeight + 'px' : '0px';
      };
      btn.addEventListener('click', onClick);
      cleanups.push(() => btn.removeEventListener('click', onClick));
    });

    // Form validation
    const fm = $('form');
    if (fm) {
      const onSubmit = (e) => {
        e.preventDefault();
        let ok = 1;
        $$('.fld', fm).forEach((f) => {
          const i = $('input,textarea,select', f);
          if (!i) return;
          const v = i.value.trim();
          const bad = !v || (i.type === 'email' && !/^\S+@\S+\.\S+$/.test(v)) || (i.tagName === 'TEXTAREA' && v.length < 20);
          f.classList.toggle('bad', bad);
          if (bad) ok = 0;
        });
        if (ok) {
          fm.innerHTML = '<h3>Thanks. We will reply within one business day.</h3>';
        }
      };
      fm.addEventListener('submit', onSubmit);
      cleanups.push(() => fm.removeEventListener('submit', onSubmit));
    }

    // WebGL shader hero
    $$('.gl').forEach((cv) => {
      const g = cv.getContext('webgl');
      if (!g) return;
      const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
      const fs = 'precision mediump float;uniform vec2 r,m;uniform float t,l;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){vec2 u=gl_FragCoord.xy/r;vec2 q=u*3.;float d=distance(u*vec2(r.x/r.y,1.),m*vec2(r.x/r.y,1.));q+=.35*sin(12.*d-t*2.)*exp(-3.*d);float v=n(q+t*.2)*.6+n(q*2.-t*.3)*.4;vec3 dark=mix(vec3(.027,.027,.039),vec3(.85,.70,.49),smoothstep(.48,.92,v))+vec3(.24,.17,.10)*n(q*.5+t*.1)*.45;vec3 light=mix(vec3(.968,.960,.941),vec3(.86,.74,.56),smoothstep(.48,.92,v));gl_FragColor=vec4(mix(dark,light,l),1.);}';
      const mk = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); return o; };
      const pr = g.createProgram();
      g.attachShader(pr, mk(g.VERTEX_SHADER, vs));
      g.attachShader(pr, mk(g.FRAGMENT_SHADER, fs));
      g.linkProgram(pr);
      g.useProgram(pr);
      g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
      g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
      const l = g.getAttribLocation(pr, 'p');
      g.enableVertexAttribArray(l);
      g.vertexAttribPointer(l, 2, g.FLOAT, 0, 0, 0);
      const U = (k) => g.getUniformLocation(pr, k);
      let mx = 0.5, my = 0.5, sx = 0.5, sy = 0.5, glRaf = 0;
      const mv = (e) => { mx = e.clientX / window.innerWidth; my = 1 - e.clientY / window.innerHeight; };
      window.addEventListener('mousemove', mv, { passive: true });
      const f = (t) => {
        const w = (cv.clientWidth / 2) | 0;
        const hh = (cv.clientHeight / 2) | 0;
        if (cv.width !== w && w > 0 && hh > 0) { cv.width = w; cv.height = hh; g.viewport(0, 0, w, hh); }
        sx += (mx - sx) * 0.06;
        sy += (my - sy) * 0.06;
        g.uniform2f(U('r'), w, hh);
        g.uniform2f(U('m'), sx, sy);
        g.uniform1f(U('t'), t / 1000);
        g.uniform1f(U('l'), document.documentElement.dataset.theme === 'light' ? 1 : 0);
        g.drawArrays(g.TRIANGLES, 0, 3);
        glRaf = requestAnimationFrame(f);
      };
      glRaf = requestAnimationFrame(f);
      cleanups.push(() => {
        cancelAnimationFrame(glRaf);
        window.removeEventListener('mousemove', mv);
      });
    });

    // Scroll-linked words
    const sw = $$('.sw span');
    if (sw.length) {
      const sc = () => {
        sw.forEach((e, i) => {
          if (e.closest('.trionn-hero')) {
            e.style.transform = `translateX(${(window.scrollY * 0.22).toFixed(1)}px)`;
            return;
          }
          const r = e.parentElement.getBoundingClientRect();
          e.style.transform = `translateX(${(r.top - window.innerHeight / 2) * (i % 2 ? -0.6 : 0.6)}px)`;
        });
      };
      window.addEventListener('scroll', sc, { passive: true });
      sc();
      cleanups.push(() => window.removeEventListener('scroll', sc));
    }

    // Trionn-style magnetic buttons (.btn) & scroll velocity skew on .grid .card
    $$('.btn').forEach((btn) => {
      const mm = (e) => {
        const r = btn.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.25;
        const y = (e.clientY - r.top - r.height / 2) * 0.25;
        btn.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      };
      const ml = () => {
        btn.style.transform = '';
      };
      btn.addEventListener('pointermove', mm, { passive: true });
      btn.addEventListener('pointerleave', ml);
      cleanups.push(() => {
        btn.removeEventListener('pointermove', mm);
        btn.removeEventListener('pointerleave', ml);
      });
    });

    const cards = $$('.grid .card');
    if (cards.length) {
      let lastY = window.scrollY;
      let skew = 0;
      let skewRaf = 0;
      const applySkew = () => {
        skewRaf = 0;
        skew *= 0.86;
        const val = Math.abs(skew) < 0.05 ? 0 : skew;
        cards.forEach((c) => {
          c.style.transform = val ? `skewY(${val.toFixed(2)}deg)` : '';
        });
        if (val !== 0) skewRaf = requestAnimationFrame(applySkew);
      };
      const onCardScroll = () => {
        const dy = window.scrollY - lastY;
        lastY = window.scrollY;
        skew = Math.max(-4.5, Math.min(4.5, dy * 0.08));
        if (!skewRaf) skewRaf = requestAnimationFrame(applySkew);
      };
      window.addEventListener('scroll', onCardScroll, { passive: true });
      cleanups.push(() => {
        if (skewRaf) cancelAnimationFrame(skewRaf);
        window.removeEventListener('scroll', onCardScroll);
      });
    }

    // Mouse-tracked softbox spotlight (--mx, --my) on cards, values, gear stack, tiles
    $$('.card, .val, .stack > div, .tile').forEach((el) => {
      const mv = (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
        el.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
      };
      el.addEventListener('pointermove', mv, { passive: true });
      cleanups.push(() => el.removeEventListener('pointermove', mv));
    });

    // Trionn-grade GSAP + ScrollTrigger choreography across sub-pages
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduced) {
      const ctx = gsap.context(() => {
        // 1. Hero scroll-out parallax depth
        const heroEl = $('.hero');
        const heroH1 = $('.hero h1');
        const heroBlob = $('.hero .blob');
        if (heroEl && heroH1) {
          gsap.to(heroH1, {
            y: -48,
            opacity: 0.25,
            ease: 'none',
            scrollTrigger: { trigger: heroEl, start: 'top top', end: 'bottom top', scrub: 1 },
          });
        }
        if (heroEl && heroBlob) {
          gsap.to(heroBlob, {
            y: 90,
            scale: 1.25,
            ease: 'none',
            scrollTrigger: { trigger: heroEl, start: 'top top', end: 'bottom top', scrub: 1.2 },
          });
        }

        // 2. Continuous lens-depth image parallax scrub inside frames
        $$('.thumb b img, .pj img, .svc .img img').forEach((img) => {
          gsap.fromTo(
            img,
            { yPercent: -6, scale: 1.12 },
            {
              yPercent: 6,
              scale: 1.02,
              ease: 'none',
              scrollTrigger: {
                trigger: img.closest('.thumb, .pj, .svc') || img,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1.1,
              },
            }
          );
        });

        // 3. Staggered 3D perspective reveal on cards, values, equipment, FAQs, blueprints & insights
        $$('.val, .stack > div, .faq, .sp-blueprint__item, .sp-insight-row').forEach((el, idx) => {
          gsap.fromTo(
            el,
            { y: 36, opacity: 0, rotateX: 8, transformPerspective: 900 },
            {
              y: 0,
              opacity: 1,
              rotateX: 0,
              duration: 0.85,
              delay: (idx % 3) * 0.06,
              ease: 'power3.out',
              scrollTrigger: { trigger: el, start: 'top 90%', once: true },
            }
          );
        });

        // 4. Trionn-style alternating slide & aperture ring spin on /services & auto rows
        $$('.trionn-row--auto').forEach((row, idx) => {
          const media = $('.trionn-media', row);
          const img = $('.trionn-media img', row);
          const info = $('.trionn-info', row);
          const ring = $('.ring', row);
          const flip = idx % 2 === 1;
          if (media) {
            gsap.fromTo(
              media,
              { y: 56, scale: 0.88, rotate: flip ? 3.5 : -3.5, opacity: 0.35 },
              {
                y: 0,
                scale: 1,
                rotate: 0,
                opacity: 1,
                ease: 'power2.out',
                scrollTrigger: { trigger: row, start: 'top 92%', end: 'top 38%', scrub: 1 },
              }
            );
          }
          if (img) {
            gsap.fromTo(
              img,
              { yPercent: -7, scale: 1.14 },
              {
                yPercent: 7,
                scale: 1.04,
                ease: 'none',
                scrollTrigger: { trigger: row, start: 'top bottom', end: 'bottom top', scrub: 1.1 },
              }
            );
          }
          if (info) {
            gsap.fromTo(
              info,
              { x: flip ? -42 : 42, opacity: 0 },
              {
                x: 0,
                opacity: 1,
                duration: 0.9,
                ease: 'power3.out',
                scrollTrigger: { trigger: row, start: 'top 80%', once: true },
              }
            );
          }
          if (ring) {
            gsap.to(ring, {
              rotation: 180,
              ease: 'none',
              scrollTrigger: { trigger: row, start: 'top bottom', end: 'bottom top', scrub: 1 },
            });
          }
        });
      }, root);
      cleanups.push(() => ctx.revert());
    }

    return () => {
      cleanups.forEach((fn) => fn());
      originals.forEach(([el, html]) => { el.innerHTML = html; });
    };
  }, []);

  return (
    <div ref={rootRef} className="sp-root">
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <filter id="sp-dp">
          <feTurbulence id="sp-tb" type="fractalNoise" baseFrequency="0.004" numOctaves="2" />
          <feDisplacementMap id="sp-dm" in="SourceGraphic" scale="18" />
        </filter>
      </svg>
      {children}
    </div>
  );
}
