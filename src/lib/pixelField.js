/**
 * Physics for the 10PIXELS logo made of thousands of pixels. No DOM or canvas in here, so it can be tested alone.
 * Every particle has a "home" position (its place in the logo) and a spring that pulls it back.
 */
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

/** pts: [{ x, y, c, s }]  position in px, colour class (0 white, 1 gold), size in px */
export function createField(pts) {
  const n = pts.length;
  const f = {
    n, time: 0, tb: -1,
    hx: new Float32Array(n), hy: new Float32Array(n),
    x: new Float32Array(n), y: new Float32Array(n),
    vx: new Float32Array(n), vy: new Float32Array(n),
    heat: new Float32Array(n), delay: new Float32Array(n), seed: new Float32Array(n),
    col: new Uint8Array(n), size: new Float32Array(n),
    mov: new Uint32Array(n), nMov: 0,
  };
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    f.hx[i] = f.x[i] = p.x;
    f.hy[i] = f.y[i] = p.y;
    f.col[i] = p.c;
    f.size[i] = p.s;
    f.seed[i] = Math.random();
  }
  return f;
}

/** Throws every pixel outward from (cx, cy). power ~ 0.5 .. 1.5 */
export function blastField(f, cx, cy, power) {
  f.tb = f.time;
  for (let i = 0; i < f.n; i++) {
    const ang = Math.atan2(f.hy[i] - cy, f.hx[i] - cx) + (Math.random() - 0.5) * 1.3;
    const sp = power * (260 + Math.random() * 860);
    f.vx[i] = Math.cos(ang) * sp;
    f.vy[i] = Math.sin(ang) * sp;
    f.delay[i] = Math.random() * 0.4;
    f.heat[i] = 1;
  }
}

/**
 * o = { cx, cy, px, py, radius, charge }
 *   px, py   pointer position (use -9999 when the pointer is away)
 *   radius   how far the pointer's "touch" reaches
 *   charge   0..1 while the logo is being held
 */
export function stepField(f, dt, o) {
  f.time += dt;
  const { cx, cy, px, py, radius, charge } = o;
  const R2 = radius * radius;
  const compress = 1 - 0.08 * charge;
  const jit = charge * 3.2;
  const K = 22, DAMP = 8, RETURN = 1.7;
  const jitter = jit > 0;
  let m = 0;

  for (let i = 0; i < f.n; i++) {
    let g = 1;
    if (f.tb >= 0) {
      g = clamp((f.time - f.tb - f.delay[i]) / RETURN, 0, 1);
      g = g * g * (3 - 2 * g);
    }
    const hxE = cx + (f.hx[i] - cx) * compress + (jitter ? (Math.random() - 0.5) * jit : 0);
    const hyE = cy + (f.hy[i] - cy) * compress + (jitter ? (Math.random() - 0.5) * jit : 0);
    const kk = 0.4 + K * g;
    const damp = DAMP * (0.22 + 0.78 * g);

    let ax = (hxE - f.x[i]) * kk;
    let ay = (hyE - f.y[i]) * kk;

    const dx = f.x[i] - px, dy = f.y[i] - py;
    const d2 = dx * dx + dy * dy;
    if (d2 < R2) {
      const d = Math.sqrt(d2) || 1;
      const t = 1 - d / radius;
      const force = t * t * 3200;
      ax += (dx / d) * force;
      ay += (dy / d) * force;
      f.heat[i] = Math.min(1, f.heat[i] + t * dt * 9);
    }

    let vx = (f.vx[i] + ax * dt), vy = (f.vy[i] + ay * dt);
    const decay = Math.exp(-damp * dt);
    vx *= decay; vy *= decay;
    f.vx[i] = vx; f.vy[i] = vy;
    f.x[i] += vx * dt; f.y[i] += vy * dt;

    const floor = charge * (0.35 + 0.65 * f.seed[i]) * 0.95;
    f.heat[i] = Math.max(floor, f.heat[i] - dt * 1.5);

    if (f.heat[i] > 0.01 || Math.abs(f.x[i] - f.hx[i]) + Math.abs(f.y[i] - f.hy[i]) > 0.25 || Math.abs(vx) + Math.abs(vy) > 1.5) f.mov[m++] = i;
  }
  f.nMov = m;
  if (f.tb >= 0 && f.time - f.tb > 3.2) f.tb = -1;
}
