/**
 * Page-wide scatter for the Logo Blast (idea from trionn.com): when the logo blasts, the navbar, the header
 * and every piece of visible content is thrown away from the blast centre, tumbles for a moment and then
 * flies back to its real place, in sync with the logo pixels re-assembling.
 *
 * - Works on the page you already have: it finds the visible headings, text, links, buttons, images and svgs.
 *   Add `data-blast` to anything else you want thrown, and `data-no-blast` to anything (or any section) that must stay.
 * - Only transforms are animated (Web Animations API, composite 'add'), so nothing is re-laid-out and any transform
 *   your elements already have is kept. Cost is ~one layout read, then everything runs on the compositor.
 */
const TAGS = 'h1,h2,h3,h4,h5,h6,p,li,a,button,img,video,svg,picture,figure,input,textarea,select,label,[data-blast]';
const TEXTY = 'div,span,small,strong,em,b,i,time,figcaption,td,th,dt,dd,summary,blockquote,cite';

const inlineState = new WeakMap();
let running = 0;

const hasOwnText = (el) => {
  for (let n = el.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && n.nodeValue.trim()) return true;
  return false;
};

/**
 * @param {object} o
 * @param {number} o.x, o.y   blast centre in viewport px
 * @param {number} o.power    ~0.5 .. 1.5 (same value the logo uses)
 * @param {number} o.speed    px/s of the shockwave, elements start moving when the ring reaches them
 * @param {number} o.duration ms for one element to fly out and come back
 * @param {number} o.max      most elements animated at once (keeps it smooth on slow phones)
 * @returns {number} how many elements were thrown
 */
export function blastPage(o = {}) {
  if (typeof window === 'undefined' || !document.documentElement.animate) return 0;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 0;
  const vw = window.innerWidth, vh = window.innerHeight;
  const { x = vw / 2, y = vh / 2, power = 1, speed = 1500, duration = 2500, max = 90 } = o;

  const seen = new Set();
  const raw = [];
  const push = (el) => { if (!seen.has(el)) { seen.add(el); raw.push(el); } };
  document.querySelectorAll(TAGS).forEach(push);
  document.querySelectorAll(TEXTY).forEach((el) => { if (hasOwnText(el)) push(el); });

  const vis = [];
  for (const el of raw) {
    if (el.closest('[data-no-blast]')) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) continue;
    if (r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw) continue;
    if (r.width * r.height > 0.55 * vw * vh) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || cs.display === 'none' || cs.opacity === '0') continue;
    vis.push({
      el,
      cx: r.left + r.width / 2,
      cy: r.top + r.height / 2,
      w: r.width,
      h: r.height,
      inline: cs.display === 'inline',
    });
  }
  const set = new Set(vis.map((v) => v.el));
  let picked = vis.filter((v) => { for (let p = v.el.parentElement; p; p = p.parentElement) if (set.has(p)) return false; return true; });
  if (picked.length > max) picked = picked.sort(() => Math.random() - 0.5).slice(0, max);

  const root = document.documentElement;
  root.classList.add('lb-blasting');
  running++;
  const margin = 16;
  const done = [];
  const clampRange = (val, min, maxVal) => Math.max(min, Math.min(maxVal, val));

  for (const v of picked) {
    const dist = Math.hypot(v.cx - x, v.cy - y);
    // Scatter sideways away from blast center and drop downward like gravity, staying inside viewport
    const dirX = v.cx >= x ? 1 : -1;
    const rawDx = dirX * (40 + Math.random() * 140) * power + (Math.random() - 0.5) * 80;
    const rawDy = (70 + Math.random() * 180) * power * (v.cy < vh * 0.72 ? 1 : -0.45);

    const minDx = margin + v.w / 2 - v.cx;
    const maxDx = vw - margin - v.w / 2 - v.cx;
    const minDy = margin + v.h / 2 - v.cy;
    const maxDy = vh - margin - v.h / 2 - v.cy;

    const dx = clampRange(rawDx, Math.min(minDx, 0), Math.max(maxDx, 0));
    const dy = clampRange(rawDy, Math.min(minDy, 0), Math.max(maxDy, 0));
    const rot = (Math.random() - 0.5) * 2 * (14 + Math.random() * 24) * power;
    const sc = 0.88 + Math.random() * 0.16;
    const T = (a, b, c, d) => `translate3d(${a.toFixed(1)}px,${b.toFixed(1)}px,0) rotate(${c.toFixed(1)}deg) scale(${d.toFixed(3)})`;
    const frames = [
      { transform: T(0, 0, 0, 1), offset: 0, easing: 'cubic-bezier(.16,.88,.3,1)' },
      { transform: T(dx, dy, rot, sc), offset: 0.28, easing: 'ease-out' },
      { transform: T(dx * 0.96, clampRange(dy + 14, Math.min(minDy, 0), Math.max(maxDy, 0)), rot * 1.05, sc), offset: 0.58, easing: 'cubic-bezier(.45,0,.2,1.15)' },
      { transform: T(0, 0, 0, 1), offset: 1 },
    ];

    if (v.inline) {
      const s = inlineState.get(v.el);
      if (s) s.n++; else { inlineState.set(v.el, { prev: v.el.style.display, n: 1 }); v.el.style.display = 'inline-block'; }
    }
    const opts = { duration, delay: Math.min(dist / speed, 0.5) * 1000 + Math.random() * 50, easing: 'linear', composite: 'add' };
    let anim;
    try { anim = v.el.animate(frames, opts); } catch (e) { delete opts.composite; try { anim = v.el.animate(frames, opts); } catch (e2) { anim = null; } }
    const release = () => {
      if (!v.inline) return;
      const s = inlineState.get(v.el);
      if (s && --s.n <= 0) { v.el.style.display = s.prev; inlineState.delete(v.el); }
    };
    if (anim) done.push(anim.finished.then(release, release)); else release();
  }
  Promise.all(done).then(() => { if (--running <= 0) { running = 0; root.classList.remove('lb-blasting'); } });
  return picked.length;
}
