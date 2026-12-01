// Pure state & deterministic mystery physics/lighting model for "Pintu di Bawah Karpet".
// Everything (bulb flicker, steam rise, cassette reel spin, radio frequency sweep, trapdoor slam)
// is driven deterministically from film time `t` so Chrome CDP frame-by-frame recording stays smooth.

export function clamp(v, lo, hi) {
  return Math.min(hi, Math.max(lo, v));
}

export function smooth(a, b, x) {
  const u = clamp((x - a) / (b - a), 0, 1);
  return u * u * (3 - 2 * u);
}

// Deterministic pseudo-random wave for haunted bulb flicker & radio needle jitter
export function flickerWave(t, active) {
  if (active <= 0.01) return 0;
  const s1 = Math.sin(t * 23.7) * Math.sin(t * 7.3);
  const s2 = Math.sin(t * 41.1 + 1.4);
  const dip = s1 > 0.72 && s2 > 0.35 ? 0.28 : 1.0;
  return clamp(active * (0.86 + 0.14 * Math.sin(t * 11.2)) * dip, 0, 1);
}

export function radioNeedlePos(t) {
  // Sweeps back and forth nervously between 0.22 and 0.78 on the dial
  return 0.5 + 0.24 * Math.sin(t * 1.15) + 0.05 * Math.sin(t * 7.3);
}
