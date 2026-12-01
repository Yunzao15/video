// Isometric geometry builders & animated props for "Pintu di Bawah Karpet" (90s Mystery Bunker Cutaway).
import { cameraOf, extrude, iso, pathOf, ringOf, slabOf, circleRing, lineOnTop, dotsSvg, segment } from "./kit/iso-kit.mjs";
import * as G from "./kit/lathe.mjs";

export const DEG = Math.PI / 180;
export const fix = (v) => +v.toFixed(2);

export function partSvg(paths, { tone = "mid", inner = "", cls = "" } = {}) {
  const shades = paths.shades
    .map((d, shade) => (d ? `<path class="iso-shade" data-shade="${shade}" d="${d}"/>` : ""))
    .join("");
  const top = paths.top ? `<path class="iso-top" d="${paths.top}"/>` : "";
  const bevel = paths.bevel ? `<path class="iso-line iso-bevel" data-tone="faint" d="${paths.bevel}"/>` : "";
  const crease = paths.crease ? `<path class="iso-line iso-crease" data-tone="faint" d="${paths.crease}"/>` : "";
  const outline = paths.outline ? `<path class="iso-line iso-edge" data-tone="${tone}" d="${paths.outline}"/>` : "";
  return `<g class="iso-solid ${cls}">${shades}${top}${bevel}${crease}${inner}${outline}</g>`;
}

export function block(P, { x, y, w, d, r = 0 }, z0, z1, mat, tone = "mid", bevel = 0, inner = "") {
  const paths = slabOf({ x, y, w, d, r }, z0, z1 - z0, P, r > 0 ? 6 : 1, bevel);
  return `<g class="mat-${mat}">${partSvg(paths, { tone, inner })}</g>`;
}

export function polyZ(P, ring, z0, z1, mat, tone = "mid", bevel = 0, inner = "", convex = true) {
  const paths = extrude(ring, z0, z1 - z0, P, { convex, bevel });
  return `<g class="mat-${mat}">${partSvg(paths, { tone, inner })}</g>`;
}

export function cyl(P, cx, cy, r, z0, z1, mat, tone = "mid", steps = 20, bevel = 0, inner = "") {
  const paths = extrude(circleRing(cx, cy, r, steps), z0, z1 - z0, P, { convex: true, bevel });
  return `<g class="mat-${mat}">${partSvg(paths, { tone, inner })}</g>`;
}

export function rod(P, axis, o, s0, s1, r, mat, tone = "mid") {
  const F = G.frameAlong(o, axis);
  const paths = G.solidOf([[s0, r], [s1, r]], F, P);
  return `<g class="mat-${mat}">${partSvg(paths, { tone })}</g>`;
}

export function planeXY(P, z) {
  const { sinA, cosA, sinE, cosE, k } = cameraOf(P);
  const [x0, y0] = iso([0, 0, z], P);
  return [sinA * k, cosA * sinE * k, -cosA * k, sinA * sinE * k, x0, y0];
}

export function planeWallX(P, x) {
  // u runs +y, v runs +z
  const { sinA, cosA, sinE, cosE, k } = cameraOf(P);
  const [x0, y0] = iso([x, 0, 0], P);
  return [-cosA * k, sinA * sinE * k, 0, -cosE * k, x0, y0];
}

export function planeWallY(P, y) {
  // u runs +x, v runs +z
  const { sinA, cosA, sinE, cosE, k } = cameraOf(P);
  const [x0, y0] = iso([0, y, 0], P);
  return [sinA * k, cosA * sinE * k, 0, -cosE * k, x0, y0];
}

export function matrixAttr(m) {
  return `matrix(${m.map((v) => +v.toFixed(4)).join(" ")})`;
}

// Extrude an X-Z polygon along Y (used for hinged trapdoor swinging in X-Z)
export function slabY(P, poly, y0, y1, mat, tone = "mid") {
  const n = poly.length;
  let area = 0;
  for (let i = 0; i < n; i++) {
    const [ax, az] = poly[i];
    const [bx, bz] = poly[(i + 1) % n];
    area += ax * bz - bx * az;
  }
  const ring = area < 0 ? [...poly].reverse() : poly;
  const { sinA, cosA, sinE, cosE } = cameraOf(P);
  const V = [cosA * cosE, sinA * cosE, sinE];
  const L = [-sinA, cosA, 1.2];
  const lLen = Math.hypot(...L);
  const lo = ring.map(([x, z]) => iso([x, y0, z], P));
  const hi = ring.map(([x, z]) => iso([x, y1, z], P));
  const faces = [];
  const facing = [];
  for (let i = 0; i < n; i++) {
    const [x0, z0] = ring[i];
    const [x1, z1] = ring[(i + 1) % n];
    const len = Math.hypot(x1 - x0, z1 - z0) || 1;
    const normal = [(z1 - z0) / len, 0, -(x1 - x0) / len];
    const f = normal[0] * V[0] + normal[2] * V[2] > 1e-6;
    facing.push(f);
    if (!f) continue;
    const light = (normal[0] * L[0] + normal[2] * L[2]) / lLen;
    const shade = light < -0.2 ? 0 : light < 0.15 ? 1 : light < 0.5 ? 2 : 3;
    const depth = ((x0 + x1) / 2) * V[0] + ((z0 + z1) / 2) * V[2];
    faces.push({ d: pathOf([lo[i], lo[(i + 1) % n], hi[(i + 1) % n], hi[i]], true), shade, depth });
  }
  faces.sort((a, b) => a.depth - b.depth);
  const outline = [];
  const crease = [];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    if (facing[i]) {
      outline.push(pathOf([lo[i], lo[j]]));
      crease.push(pathOf([hi[i], hi[j]]));
    } else outline.push(pathOf([hi[i], hi[j]]));
    if (facing[(i + n - 1) % n] !== facing[i]) outline.push(pathOf([lo[i], hi[i]]));
  }
  const sides = faces.map((f) => `<path class="iso-shade" data-shade="${f.shade}" d="${f.d}"/>`).join("");
  return `<g class="iso-solid mat-${mat}">${sides}<path class="iso-top" d="${pathOf(hi, true)}"/><path class="iso-line iso-crease" data-tone="faint" d="${crease.join("")}"/><path class="iso-line iso-edge" data-tone="${tone}" d="${outline.join("")}"/></g>`;
}

export const rot2 = (pts, [px, py], deg) => {
  const c = Math.cos(deg * DEG);
  const s = Math.sin(deg * DEG);
  return pts.map(([x, y]) => [px + (x - px) * c - (y - py) * s, py + (x - px) * s + (y - py) * c]);
};

export const rectPoly = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

// Dynamic: Red rug rolling/lifting back off the trapdoor
export function rugSvg(P, lift, stepPulse = 0) {
  const xStart = 38 + 64 * lift; // Uncovers x=38..102 cleanly as lift->1
  const out = [];
  if (xStart < 138) {
    const rugBox = { x: xStart, y: 40, w: 140 - xStart, d: 100, r: 1.5 };
    const seam = [
      lineOnTop([xStart + 6, 46], [134, 46], 157.5, P),
      lineOnTop([xStart + 6, 134], [134, 134], 157.5, P),
      lineOnTop([134, 46], [134, 134], 157.5, P),
    ].join("");
    out.push(`<g data-part="rug">${block(P, rugBox, 156, 157.5, "rug", "mid", 0, seam)}</g>`);
    // Rug fringes along y edges
    const fringes = [];
    for (let x = xStart + 4; x <= 136; x += 6) {
      fringes.push(segment([x, 40, 156.5], [x, 36.5, 156.2], P));
      fringes.push(segment([x, 140, 156.5], [x, 143.5, 156.2], P));
    }
    out.push(`<path class="iso-line" data-tone="lo" d="${fringes.join("")}"/>`);
  }
  // Rolled edge cylinder when rug is folded back
  if (lift > 0.04) {
    const rollR = 3.2 + lift * 2.2;
    out.push(`<g data-part="rug">${rod(P, [0, 1, 0], [xStart + rollR * 0.6, 0, 157.5 + rollR], 40, 140, rollR, "rug", "mid")}</g>`);
  }
  // Faint footprints / dust shockwave on climax overhead footsteps
  if (stepPulse > 0.01) {
    const [fx, fy] = iso([82, 85, 157.6], P);
    out.push(`<ellipse class="bk-footprint" cx="${fx.toFixed(1)}" cy="${fy.toFixed(1)}" rx="${(14 * stepPulse).toFixed(1)}" ry="${(7 * stepPulse).toFixed(1)}" style="opacity:${(0.45 * (1 - stepPulse * 0.6)).toFixed(2)}"/>`);
  }
  return out.join("");
}

// Dynamic: Hinged wooden trapdoor + rusted iron hinges + handle + rusted padlock
export function trapdoorSvg(P, open01, padlockOpen01) {
  const angle = -open01 * 84; // Swings upward around hinge at [60, 155] toward -x / +z
  const hinge = [60, 155.5];
  const doorProfile = rot2(rectPoly(60, 152, 102, 155.8), hinge, angle);
  const out = [];
  // Iron hinges fixed on frame
  for (const hy of [64, 96]) {
    out.push(block(P, { x: 56, y: hy - 2.5, w: 7, d: 5, r: 0.5 }, 155.5, 157, "iron", "mid"));
  }
  // The door slab rotating in X-Z
  out.push(`<g data-part="trapdoor">${slabY(P, doorProfile, 58, 102, "wood-dark", "mid")}</g>`);
  // Cross slats & iron ring pull rotating with the door
  const ringPts = rot2([[94, 155.8], [97, 155.8], [97, 158], [94, 158]], hinge, angle);
  out.push(`<g data-part="trapdoor">${slabY(P, ringPts, 77, 83, "iron", "mid")}</g>`);
  // Rusted padlock at the latch front (x=104, y=80)
  const lockZ = padlockOpen01 > 0.5 ? 156.8 : 156;
  const lockDrop = padlockOpen01 * 2.5;
  out.push(`<g data-part="padlock">${block(P, { x: 102.5, y: 76.5, w: 5.5, d: 7, r: 0.8 }, lockZ - lockDrop, lockZ + 4.5 - lockDrop, "rust", "mid")}</g>`);
  const shackleShift = padlockOpen01 * 2.2;
  out.push(`<path class="iso-line" data-tone="hi" d="${segment([105.2, 78.2, lockZ + 4.5 - lockDrop], [105.2, 78.2, lockZ + 7.2 - lockDrop + shackleShift], P)}${segment([105.2, 81.8, lockZ + 4.5 - lockDrop], [105.2, 81.8, lockZ + 7.2 - lockDrop + shackleShift], P)}"/>`);
  return out.join("");
}

// Dynamic: Hinged thick iron safe door (rotating in X-Y plane around hinge at [218, 64])
export function safeDoorSvg(P, open01) {
  const angle = open01 * 58; // Opens outward toward +y, swinging toward viewer
  const hinge = [219, 63];
  const doorRing = rot2(rectPoly(219, 60.5, 259, 64.5), hinge, angle);
  const out = [];
  out.push(`<g data-part="safe">${polyZ(P, doorRing, 14, 62, "iron", "mid", 0.6)}</g>`);
  // 3-spoke vault wheel mounted on the outside face of the rotating safe door
  const wheelC = rot2([[244, 66.2]], hinge, angle)[0];
  const wheelRing = circleRing(wheelC[0], wheelC[1], 6.5, 16);
  out.push(`<g data-part="safe">${polyZ(P, wheelRing, 36, 39.5, "steel", "hi")}</g>`);
  for (let i = 0; i < 3; i++) {
    const a = (i * 120 + open01 * 90) * DEG;
    const tip = [wheelC[0] + 5.5 * Math.cos(a), wheelC[1] + 5.5 * Math.sin(a)];
    out.push(segment([wheelC[0], wheelC[1], 40], [tip[0], tip[1], 40], P));
  }
  return out.join("");
}

// Dynamic: Vintage Radio front dial (glowing green frequency window + sweeping needle)
export function radioFaceSvg(P, needle01, glow01, t) {
  const m = matrixAttr(planeWallY(P, 154.2));
  const nx = 146 + needle01 * 26;
  const wavePts = [];
  for (let i = 0; i <= 14; i++) {
    const wx = 146 + (i / 14) * 26;
    const wy = 88.0 + Math.sin(t * 14 + i * 1.3) * 1.9 * glow01;
    wavePts.push(`${i ? "L" : "M"}${wx.toFixed(1)} ${wy.toFixed(1)}`);
  }
  return `<g transform="${m}">
    <rect class="bk-radio-screen" x="144.5" y="84" width="29" height="8" rx="1"/>
    <rect class="bk-radio-glow" x="145.2" y="84.7" width="27.6" height="6.6" rx="0.6" style="opacity:${(0.2 + glow01 * 0.48).toFixed(2)}"/>
    <path class="bk-radio-wave" d="${wavePts.join("")}" style="opacity:${glow01.toFixed(2)}"/>
    <line class="bk-radio-needle" x1="${nx.toFixed(1)}" y1="84.5" x2="${nx.toFixed(1)}" y2="91.5"/>
    <rect x="145" y="72" width="16" height="9.5" rx="1" fill="#2a1f16" stroke="#18120c" stroke-width="0.6"/>
    ${[0, 1, 2, 3].map((i) => `<line x1="146.5" y1="${(73.6 + i * 2.1).toFixed(1)}" x2="159.5" y2="${(73.6 + i * 2.1).toFixed(1)}" stroke="#6e543c" stroke-width="0.7"/>`).join("")}
    <circle cx="166.5" cy="76.5" r="2.6" fill="#d6c59c" stroke="#18120c" stroke-width="0.6"/>
    <circle cx="173.5" cy="76.5" r="2.6" fill="#d6c59c" stroke="#18120c" stroke-width="0.6"/>
  </g>`;
}

// Dynamic: Cassette Tape Recorder spinning reels + tape window on top face (z = 78.2)
export function cassetteReelsSvg(P, spinAngle) {
  const m = matrixAttr(planeXY(P, 78.2));
  const spoke = (cx, cy, a) => {
    const lines = [];
    for (let i = 0; i < 3; i++) {
      const th = a + (i * 2 * Math.PI) / 3;
      lines.push(`<line x1="${cx}" y1="${cy}" x2="${(cx + 3.2 * Math.cos(th)).toFixed(2)}" y2="${(cy + 3.2 * Math.sin(th)).toFixed(2)}" stroke="#e6dfd1" stroke-width="0.9"/>`);
    }
    return `<circle cx="${cx}" cy="${cy}" r="3.8" fill="#17181c" stroke="#646873" stroke-width="0.6"/>${lines.join("")}<circle cx="${cx}" cy="${cy}" r="1.2" fill="#d6dce3"/>`;
  };
  return `<g transform="${m}">
    <rect x="148" y="167" width="22" height="12" rx="1.2" fill="#22242a" stroke="#111215" stroke-width="0.7"/>
    ${spoke(154, 173, spinAngle)}
    ${spoke(164, 173, spinAngle + 0.7)}
    <rect x="148" y="181" width="4" height="3.5" fill="#8f959e" stroke="#18191d" stroke-width="0.4"/>
    <rect x="153" y="181.8" width="4" height="2.7" fill="#c92a2a" stroke="#18191d" stroke-width="0.4"/>
    <rect x="158" y="181" width="4" height="3.5" fill="#8f959e" stroke="#18191d" stroke-width="0.4"/>
    <rect x="163" y="181" width="4" height="3.5" fill="#8f959e" stroke="#18191d" stroke-width="0.4"/>
  </g>`;
}

// Dynamic: Coffee Steam wisps curling up from the ceramic mug
export function steamSvg(P, t, active = 1) {
  if (active <= 0.02) return "";
  const wisps = [];
  for (let i = 0; i < 3; i++) {
    const pts = [];
    for (let s = 0; s <= 10; s++) {
      const f = s / 10;
      const dx = Math.sin(t * 2.4 + i * 2.1 + f * 4.5) * (1.8 + f * 2.8);
      const dy = Math.cos(t * 1.9 + i * 1.7 + f * 3.8) * (1.2 + f * 1.8);
      const z = 82.5 + f * 19;
      pts.push(iso([193 + (i - 1) * 2.2 + dx, 152 + (i - 1) * 1.4 + dy, z], P));
    }
    const op = (active * (0.45 - i * 0.08)).toFixed(2);
    wisps.push(`<path class="bk-steam" d="${pathOf(pts)}" style="stroke-width:${(2.1 - i * 0.35).toFixed(1)}px;stroke-opacity:${op}"/>`);
  }
  return wisps.join("");
}

// Dynamic: Live animated current pulse along the cable from the fusebox to the desk
export function cableFlowSvg(P, t, active) {
  if (active <= 0.02) return "";
  const route = [
    [206, 15, 60],
    [206, 15, 13.5],
    [206, 118, 13.5],
    [195, 126, 13.5],
    [195, 126, 68],
    [182, 134, 68.5],
  ];
  const d = pathOf(route.map((p) => iso(p, P)));
  const off = (-(t * 26) % 800).toFixed(1);
  return `<path class="bk-cable-glow" d="${d}"/><path class="bk-cable-dash" d="${d}" style="stroke-dashoffset:${off};opacity:${active.toFixed(2)}"/>`;
}

// Dynamic: Hanging Bunker Bulb & light cone
export function bulbSvg(P, flicker01) {
  const out = [];
  // Cord from ceiling beam down to bulb
  out.push(`<path class="iso-line" data-tone="hi" d="${segment([176, 150, 146], [176, 150, 120], P)}"/>`);
  out.push(cyl(P, 176, 150, 2.2, 116.5, 120.5, "brass", "mid", 12));
  const [bx, by] = iso([176, 150, 114], P);
  if (flicker01 > 0.05) {
    const [tx, ty] = iso([176, 150, 68], P);
    out.push(`<polygon class="bk-bulb-beam" points="${bx.toFixed(1)},${by.toFixed(1)} ${(tx - 58).toFixed(1)},${(ty + 28).toFixed(1)} ${(tx + 58).toFixed(1)},${(ty + 28).toFixed(1)}" style="opacity:${(flicker01 * 0.24).toFixed(3)}"/>`);
    out.push(`<circle class="bk-bulb-glow" cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="${(8 + flicker01 * 9).toFixed(1)}" style="opacity:${(flicker01 * 0.45).toFixed(3)}"/>`);
  }
  const fill = flicker01 > 0.2 ? "#fff4b8" : "#6c695d";
  out.push(`<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="3.2" fill="${fill}" stroke="#18191d" stroke-width="0.9"/>`);
  return out.join("");
}
