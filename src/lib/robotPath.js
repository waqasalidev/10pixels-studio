// Shared timeline for the robot journey (no three.js import, so UI code can use it cheaply).
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export const Z0 = 12;                   // starting depth in deep space
export const Z1 = -132;                 // final stop inside the studio
export const WINDOW_Z = -114;           // studio window glass plane z
export const SHARD_RUN = 16;            // distance over which shattered studio glass flies
export const DIVE_END = 0.62;           // scroll progress where space dive reaches atmospheric entry
export const TRAVEL_END = 0.80;         // scroll progress where robot finishes crashing through studio window and stops

/**
 * Robot z position for scroll progress p (0..1).
 * Smoothly accelerates from orbit, dives toward Earth, bursts through the studio window, and decelerates inside.
 */
export const robotZ = (p) => {
  const t = clamp(p / TRAVEL_END);
  const ease = 0.5 - 0.5 * Math.cos(Math.PI * t);
  return Z0 + (Z1 - Z0) * ease;
};

/**
 * Robot y trajectory (orbital altitude -> steep dive toward Earth -> levels off to smash through studio window).
 */
export const robotY = (p) => {
  const t = clamp(p / TRAVEL_END);
  const diveCurve = Math.pow(1 - t, 1.85);
  const arc = Math.sin(t * Math.PI) * 2.5;
  return diveCurve * 15 + arc * (1 - t);
};

/**
 * Dive pitch intensity (0 = upright, 1 = full head-first nose dive toward Earth).
 */
export const divePitch = (p) => {
  const enter = clamp(p / 0.14);
  const levelOut = 1 - clamp((p - (DIVE_END - 0.04)) / 0.18);
  return enter * levelOut;
};

export const isWindowBroken = (p) => robotZ(p) < WINDOW_Z;
