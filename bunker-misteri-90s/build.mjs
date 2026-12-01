// Builds interactive SVG pages and film/film.html for "Pintu di Bawah Karpet" (90s Mystery Bunker).
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "./kit/iso-kit.mjs";
import { kitScript } from "./scripts/inline-kit.mjs";
import { filmPage } from "./kit/film-page.mjs";
import { block, polyZ, cyl, rod, planeWallX, planeWallY, matrixAttr } from "./parts.mjs";
import { W, H, P } from "./view.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const at = (p) => k.iso(p, P);
const L = (d, tone = "mid") => (d ? k.lineSvg(d, { tone }) : "");

// 1. Subterranean Bunker Slab & Cutaway Soil Base (z = -6..12)
function bunkerBase() {
  const out = [];
  // Earth cutaway strata beneath floor
  out.push(block(P, { x: -4, y: -4, w: 274, d: 248, r: 2 }, -6, 4, "earth", "lo"));
  // Bunker concrete floor slab (z = 4..12)
  const floorSeams = [
    k.lineOnTop([80, 14], [80, 238], 12.1, P),
    k.lineOnTop([160, 14], [160, 238], 12.1, P),
    k.lineOnTop([14, 90], [262, 90], 12.1, P),
    k.lineOnTop([14, 170], [262, 170], 12.1, P),
  ].join("");
  out.push(block(P, { x: 0, y: 0, w: 266, d: 240, r: 1 }, 4, 12, "concrete", "mid", 0, floorSeams));
  return out.join("");
}

// 2. Bunker Concrete Back Walls (x=0..14 and y=0..14, z=12..146)
function bunkerWalls() {
  const out = [];
  // Left-back concrete wall (x = 0..14, y = 0..240)
  out.push(block(P, { x: 0, y: 0, w: 14, d: 240, r: 0 }, 12, 146, "concrete", "lo"));
  // Right-back concrete wall (y = 0..14, x = 14..266)
  out.push(block(P, { x: 14, y: 0, w: 252, d: 14, r: 0 }, 12, 146, "concrete", "lo"));

  // Wall concrete panel seams on left wall (x=14) & right wall (y=14)
  for (const y of [60, 120, 180]) out.push(L(k.segment([14.1, y, 12], [14.1, y, 146], P), "lo"));
  for (const x of [70, 130, 195]) out.push(L(k.segment([x, 14.1, 12], [x, 14.1, 146], P), "lo"));

  // Deep claw scratch marks on left concrete wall near the ladder (x=14.2, y=108..134, z=56..96)
  out.push(`<g data-part="scratches">`);
  for (let i = 0; i < 4; i++) {
    const yy = 112 + i * 4.5;
    const pts = [[14.3, yy, 92 - i * 1.5], [14.3, yy + 3.2, 74 - i * 1.2], [14.3, yy + 7.5, 58 - i * 1.8]];
    out.push(`<path class="bk-scratch" d="${k.pathOf(pts.map(at))}"/>`);
  }
  out.push(`</g>`);

  // House Blueprint / Map Board pinned to left concrete wall (y = 144..198, z = 64..116)
  out.push(`<g data-part="blueprint">`);
  out.push(block(P, { x: 14, y: 144, w: 3, d: 54, r: 0.5 }, 64, 116, "wood-dark", "mid"));
  out.push(block(P, { x: 16.5, y: 147, w: 1.5, d: 48, r: 0 }, 67, 113, "paper", "hi"));
  const mx = matrixAttr(planeWallX(P, 18.2));
  out.push(`<g transform="${mx}">
    <rect x="150" y="71" width="42" height="38" fill="none" stroke="#364663" stroke-width="0.9"/>
    <line x1="150" y1="90" x2="192" y2="90" stroke="#364663" stroke-width="0.7"/>
    <line x1="171" y1="71" x2="171" y2="109" stroke="#364663" stroke-width="0.7"/>
    <circle cx="161" cy="98" r="5" fill="none" stroke="#c92a2a" stroke-width="1.2"/>
    <path d="M157 76 L165 84 M165 76 L157 84" stroke="#c92a2a" stroke-width="1.4"/>
  </g>`);
  out.push(`</g>`);

  // Three Polaroid Photos pinned to left wall (y = 204..234, z = 72..114)
  out.push(`<g data-part="polaroid">`);
  for (const [py, pz] of [[204, 92], [220, 88], [210, 68]]) {
    out.push(block(P, { x: 14, y: py, w: 2, d: 13, r: 0 }, pz, pz + 16, "paper", "hi"));
    out.push(block(P, { x: 15.8, y: py + 1.5, w: 0.8, d: 10, r: 0 }, pz + 4.5, pz + 14.2, "dark", "lo"));
    // Red thumbtack
    out.push(k.dotsSvg([at([16.8, py + 6.5, pz + 15])], { size: 0.8, tone: "hi" }));
  }
  out.push(`</g>`);

  // Rusted pipes running along back-right wall (y=14..18)
  out.push(`<g data-part="pipes">`);
  out.push(rod(P, [1, 0, 0], [0, 17, 126], 14, 260, 2.2, "rust", "mid"));
  out.push(rod(P, [1, 0, 0], [0, 17, 116], 14, 180, 1.5, "rust", "lo"));
  for (const x of [48, 108, 168, 232]) {
    out.push(block(P, { x: x - 1.5, y: 14, w: 3, d: 6, r: 0.3 }, 122.5, 129.5, "iron", "mid"));
  }
  out.push(`</g>`);

  // Active Fuse Box (Kotak Sekering) on back-right wall (x=192..224, y=14..24, z=58..98)
  out.push(`<g data-part="fusebox">`);
  out.push(block(P, { x: 192, y: 14, w: 32, d: 9, r: 1 }, 58, 98, "iron", "mid", 0.5));
  out.push(block(P, { x: 195, y: 22.5, w: 26, d: 2, r: 0.5 }, 61, 95, "steel", "hi"));
  const my = matrixAttr(planeWallY(P, 24.7));
  out.push(`<g transform="${my}">
    <rect x="199" y="73" width="18" height="16" fill="#23262e" stroke="#111216" stroke-width="0.6"/>
    <rect x="202" y="78" width="4" height="6" fill="#d93a2a"/>
    <rect x="210" y="78" width="4" height="6" fill="#d93a2a"/>
    <circle class="bk-fuse-led" cx="208" cy="91.8" r="1.5"/>
    <path d="M208 69 L204 64 L208 64 L206 60" fill="none" stroke="#ffe259" stroke-width="1"/>
  </g>`);
  out.push(`</g>`);

  return out.join("");
}

// 3. Iron Safe (Brankas Besi) in back-right corner (x=218..260, y=20..62, z=12..62)
function safeBody() {
  const out = [];
  out.push(`<g data-part="safe">`);
  // Outer thick safe walls leaving front-right cavity dark
  out.push(block(P, { x: 218, y: 20, w: 42, d: 38, r: 1.5 }, 12, 62, "iron", "lo", 0.6));
  // Dark recessed interior shadow visible when door swings open
  out.push(block(P, { x: 223, y: 56, w: 32, d: 4.5, r: 0 }, 16, 58, "dark", "lo"));
  // Shelf inside safe
  out.push(block(P, { x: 223, y: 55, w: 32, d: 5, r: 0 }, 35, 37, "steel", "mid"));
  out.push(`</g>`);
  return out.join("");
}

// 4. Iron Ladder descending from trapdoor (x=72..92, y=72..78, z=12..154)
function ironLadder() {
  const out = [];
  out.push(`<g data-part="ladder">`);
  // Two vertical rails
  out.push(rod(P, [0, 0, 1], [72, 74, 0], 12, 152, 1.8, "rust", "mid"));
  out.push(rod(P, [0, 0, 1], [72, 92, 0], 12, 152, 1.8, "rust", "mid"));
  // Horizontal rungs every 16 units
  for (let z = 24; z <= 144; z += 16) {
    out.push(rod(P, [0, 1, 0], [72, 0, z], 74, 92, 1.4, "rust", "hi"));
  }
  out.push(`</g>`);
  return out.join("");
}

// 5. Wooden Desk & Static Props (Desk + Radio Cabinet + Cassette Body + Ceramic Mug + Paper Note)
function bunkerDeskAndProps() {
  const out = [];
  // Desk legs (z=12..64)
  out.push(`<g data-part="desk">`);
  for (const [lx, ly] of [[138, 124], [212, 124], [138, 188], [212, 188]]) {
    out.push(block(P, { x: lx, y: ly, w: 5.5, d: 5.5, r: 0.4 }, 12, 64, "wood-dark", "lo"));
  }
  // Desk apron & drawer face
  out.push(block(P, { x: 138, y: 124, w: 79, d: 69, r: 0.5 }, 57, 64, "wood-dark", "mid"));
  // Desk top (z=64..68)
  const deskGrain = [
    k.lineOnTop([138, 144], [220, 144], 68.1, P),
    k.lineOnTop([138, 168], [220, 168], 68.1, P),
  ].join("");
  out.push(block(P, { x: 135, y: 121, w: 86, d: 75, r: 1 }, 64, 68, "wood", "mid", 0.4, deskGrain));
  out.push(`</g>`);

  // Vintage Radio Cabinet (back-left on desk: x=142..178, y=128..154, z=68..96)
  out.push(`<g data-part="radio">`);
  out.push(block(P, { x: 142, y: 128, w: 36, d: 26, r: 2 }, 68, 96, "wood-dark", "mid", 0.5));
  // Telescoping antenna angled up
  out.push(L(k.segment([146, 132, 96], [140, 126, 122], P), "hi"));
  out.push(k.dotsSvg([at([140, 126, 122])], { size: 1.1, tone: "hi" }));
  out.push(`</g>`);

  // Cassette Tape Recorder (front-left on desk: x=144..176, y=162..190, z=68..78)
  out.push(`<g data-part="cassette">`);
  out.push(block(P, { x: 144, y: 162, w: 32, d: 28, r: 1.5 }, 68, 78, "dark", "mid", 0.4));
  out.push(block(P, { x: 146, y: 164, w: 28, d: 24, r: 1 }, 77.5, 78.2, "steel", "hi"));
  out.push(`</g>`);

  // Ceramic Coffee Mug + Handle + Dark Coffee Top (center-right on desk: cx=194, cy=152, z=68..83)
  out.push(`<g data-part="coffee">`);
  out.push(block(P, { x: 199, y: 150.5, w: 6, d: 3, r: 1 }, 72, 79.5, "ceramic", "mid"));
  out.push(cyl(P, 193, 152, 6.2, 68, 83, "ceramic", "hi", 20, 0.3));
  out.push(cyl(P, 193, 152, 4.9, 81.8, 83.2, "coffee", "lo", 18));
  out.push(`</g>`);

  // Handwritten Note Paper & Pen (front-right on desk: x=186..213, y=166..189, z=68..69.5)
  out.push(`<g data-part="note">`);
  out.push(block(P, { x: 186, y: 166, w: 27, d: 22, r: 0.4 }, 68, 69.2, "paper", "hi"));
  // Ink lines & red underline for today's date
  for (let row = 0; row < 4; row++) {
    const yy = 171 + row * 4;
    out.push(`<path class="${row === 3 ? "bk-red-mark" : "bk-ink-line"}" d="${k.lineOnTop([190, yy], [row === 3 ? 204 : 209, yy], 69.3, P)}"/>`);
  }
  // Pen resting beside paper
  out.push(rod(P, [0.9, 0.4, 0], [183, 163, 69.2], 0, 14, 0.7, "iron", "hi"));
  out.push(`</g>`);

  return out.join("");
}

// 6. Upper Living Room Cutaway Slab & Interior (z = 146..270)
// Covers x=0..146, y=0..240 with a clean architectural cutaway edge so the bunker below stays clearly visible!
function upperLivingRoom() {
  const out = [];
  // Floor structural concrete/joist underside (z=146..152) with trapdoor hole cut out at x=58..104, y=56..104!
  // We split the floor slab cleanly around the trapdoor opening so the iron ladder passes straight down!
  const floorRects = [
    { x: 0, y: 0, w: 146, d: 56 },        // Back-right strip
    { x: 0, y: 56, w: 58, d: 48 },        // Behind trapdoor
    { x: 104, y: 56, w: 42, d: 48 },      // Front of trapdoor
    { x: 0, y: 104, w: 146, d: 136 },     // Left living room main area (for sofa!)
  ];
  for (const r of floorRects) {
    out.push(block(P, { ...r, r: 0 }, 146, 152, "concrete", "lo"));
    out.push(block(P, { ...r, r: 0 }, 152, 156, "wood", "mid"));
  }
  // Hardwood plank lines across upper living room
  for (let y = 16; y < 236; y += 16) {
    if (y >= 56 && y <= 104) continue;
    out.push(L(k.lineOnTop([12, y], [144, y], 156.1, P), "lo"));
  }

  // Trapdoor wooden rim frame
  out.push(block(P, { x: 56, y: 54, w: 50, d: 4, r: 0.3 }, 155.5, 157.2, "wood-dark", "mid"));
  out.push(block(P, { x: 56, y: 102, w: 50, d: 4, r: 0.3 }, 155.5, 157.2, "wood-dark", "mid"));

  // Living room plaster walls (x=0..10 and y=0..10, z=156..266)
  out.push(block(P, { x: 0, y: 0, w: 10, d: 240, r: 0 }, 156, 266, "plaster", "mid"));
  out.push(block(P, { x: 10, y: 0, w: 136, d: 10, r: 0 }, 156, 266, "plaster", "mid"));
  // Baseboards
  out.push(block(P, { x: 10, y: 10, w: 2, d: 230, r: 0 }, 156, 164, "wood-dark", "lo"));
  out.push(block(P, { x: 10, y: 10, w: 136, d: 2, r: 0 }, 156, 164, "wood-dark", "lo"));

  // Framed wall picture in living room (y=0 wall)
  out.push(block(P, { x: 46, y: 10, w: 36, d: 2, r: 0.4 }, 198, 228, "wood-dark", "mid"));
  out.push(block(P, { x: 49, y: 11.5, w: 30, d: 1, r: 0 }, 201, 225, "paper", "hi"));

  // Old Sofa against left living room wall (x=14..58, y=154..226, z=156..196)
  out.push(`<g data-part="sofa">`);
  // Legs
  for (const [sx, sy] of [[16, 158], [52, 158], [16, 220], [52, 220]]) {
    out.push(block(P, { x: sx, y: sy, w: 4, d: 4, r: 0.5 }, 156, 162, "wood-dark", "lo"));
  }
  // Base & seat cushions
  out.push(block(P, { x: 14, y: 154, w: 44, d: 72, r: 2 }, 162, 174, "sofa", "mid", 0.5));
  out.push(block(P, { x: 24, y: 162, w: 33, d: 28, r: 2.5 }, 174, 181, "sofa", "hi", 0.4));
  out.push(block(P, { x: 24, y: 191, w: 33, d: 28, r: 2.5 }, 174, 181, "sofa", "hi", 0.4));
  // Backrest & armrests
  out.push(block(P, { x: 14, y: 154, w: 12, d: 72, r: 2 }, 174, 202, "sofa", "mid", 0.5));
  out.push(block(P, { x: 14, y: 154, w: 44, d: 9, r: 2 }, 174, 190, "sofa", "hi", 0.4));
  out.push(block(P, { x: 14, y: 217, w: 44, d: 9, r: 2 }, 174, 190, "sofa", "hi", 0.4));
  out.push(`</g>`);

  // Small wooden side table + table lamp (x=18..46, y=118..144, z=156..182)
  out.push(`<g data-part="sidetable">`);
  for (const [tx, ty] of [[20, 120], [41, 120], [20, 139], [41, 139]]) {
    out.push(block(P, { x: tx, y: ty, w: 3, d: 3, r: 0.3 }, 156, 178, "wood-dark", "lo"));
  }
  out.push(block(P, { x: 18, y: 118, w: 28, d: 26, r: 1 }, 178, 181, "wood", "hi"));
  out.push(cyl(P, 32, 131, 4.5, 181, 189, "brass", "mid", 14));
  out.push(cyl(P, 32, 131, 8.5, 189, 199, "paper", "hi", 16));
  out.push(`</g>`);

  // Dim Hanging Pendant Lamp in Living Room (from top z=266 down to 228)
  out.push(`<g data-part="pendant">`);
  out.push(L(k.segment([84, 84, 270], [84, 84, 238], P), "hi"));
  out.push(cyl(P, 84, 84, 10, 231, 238, "brass", "mid", 18));
  out.push(`</g>`);

  return out.join("");
}

const defs = `<defs>
  <linearGradient id="bunkerBeam" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#ffe999" stop-opacity="0.85"/>
    <stop offset="100%" stop-color="#ffe999" stop-opacity="0"/>
  </linearGradient>
</defs>`;

const svgBody = [
  defs,
  bunkerBase(),
  bunkerWalls(),
  safeBody(),
  `<g data-dyn="safedoor"></g>`,
  ironLadder(),
  `<g data-dyn="cableflow"></g>`,
  bunkerDeskAndProps(),
  `<g data-dyn="radioface"></g>`,
  `<g data-dyn="reels"></g>`,
  `<g data-dyn="steam"></g>`,
  `<g data-dyn="bulb"></g>`,
  upperLivingRoom(),
  `<g data-dyn="trapdoor"></g>`,
  `<g data-dyn="rug"></g>`,
].join("");

const svg = `<svg class="iso-svg bk-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Potongan isometrik rumah tua dan bunker rahasia di bawah karpet">${svgBody}</svg>`;
const css = readFileSync(join(HERE, "figure.css"), "utf8");
const filmCss = css + "\n" + readFileSync(join(HERE, "film-figure.css"), "utf8");
const strip = (file) => readFileSync(join(HERE, file), "utf8").replace(/^import [^\n]+\n/gm, "").replace(/^export /gm, "");
const latheJs = strip("kit/lathe.mjs");
const modelJs = strip("model.mjs");
const partsJs = strip("parts.mjs");
const liveJs = readFileSync(join(HERE, "live.js"), "utf8");
const dataScript = `const DATA = ${JSON.stringify({ P })};`;

const script = `${kitScript()}\nconst G = (() => {\n${latheJs}\nreturn { frameAlong, solidOf };\n})();\n${dataScript}\n${modelJs}\n${partsJs}\n${liveJs}`;
const cardBody = k.plateHtml({
  fig: "Fig 1",
  title: "Pintu di Bawah Karpet",
  hint: "Animasi otomatis potongan isometrik",
  readout: "Bunker 1984 · listrik aktif",
  caption: "Potongan isometrik dua lantai: ruang tamu dengan karpet merah & trapdoor di atas, serta bunker beton bawah tanah tahun 1984 lengkap dengan tangga besi, denah, foto polaroid, kotak sekering aktif, radio tua, pemutar kaset, brankas terbuka, kopi hangat, dan catatan tanggal hari ini.",
  body: `<div class="iso-stage bk-stage">${svg}</div>`,
});
writeFileSync(join(HERE, "bunker.html"), k.pageHtml({ title: "Pintu di Bawah Karpet — Bunker Misteri", theme: "dark", body: `<style>${css}</style>${cardBody}`, width: 640, script }));

const timelinePath = join(HERE, "film", "timeline.json");
if (existsSync(timelinePath)) {
  const timeline = JSON.parse(readFileSync(timelinePath, "utf8"));
  const tags = [
    { name: "trapdoor", label: "PINTU JEBAKAN & GEMBOK" },
    { name: "bulb", label: "LISTRIK AKTIF · 1984" },
    { name: "scratches", label: "BEKAS CAKARAN" },
    { name: "blueprint", label: "DENAH & POLAROID" },
    { name: "fusebox", label: "KOTAK SEKERING AKTIF" },
    { name: "radio", label: "FREKUENSI STATIS" },
    { name: "cassette", label: "REKAMAN LANGKAH KAKI" },
    { name: "safe", label: "BRANKAS TERBUKA" },
    { name: "coffee", label: "KOPI MASIH HANGAT" },
    { name: "note", label: "TANGGAL HARI INI" },
  ];
  const html = filmPage({
    svg,
    script,
    timeline,
    css: filmCss,
    unit: "",
    spark: {
      w: 142,
      h: 48,
      lo: 0,
      hi: 100,
      end: timeline.duration,
      guides: [{ value: 75, name: "bahaya", label: "BAHAYA" }],
    },
    tags,
    endText: "",
    title: "Pintu di Bawah Karpet",
    theme: "dark",
    stage: { w: 540, h: 960 },
  });
  writeFileSync(join(HERE, "film", "film.html"), html);
  console.log("wrote", join(HERE, "film", "film.html"));
}
console.log("wrote", join(HERE, "bunker.html"));
