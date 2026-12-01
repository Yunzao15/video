import * as k from "./kit/iso-kit.mjs";

export const W = 600;
export const H = 700;
export const AZ = 44;
export const EL = 23;

const box = (x0, y0, z0, x1, y1, z1) => [
  [x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0],
  [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1],
];

export const P = k.fitProjection(
  [...box(-10, -10, -12, 275, 255, 275)],
  W,
  H,
  { pad: 24, headroom: 12, azimuth: AZ, elevation: EL }
);

export function boxOf(points, aspect, pad = 0.12) {
  const flat = points.map((p) => k.iso(p, P));
  const x0 = Math.min(...flat.map((p) => p[0]));
  const x1 = Math.max(...flat.map((p) => p[0]));
  const y0 = Math.min(...flat.map((p) => p[1]));
  const y1 = Math.max(...flat.map((p) => p[1]));
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  let w = (x1 - x0) * (1 + pad * 2);
  let h = (y1 - y0) * (1 + pad * 2);
  if (w / h > aspect) h = w / aspect;
  else w = h * aspect;
  return [cx - w / 2, cy - h / 2, w, h].map((v) => +v.toFixed(2));
}
