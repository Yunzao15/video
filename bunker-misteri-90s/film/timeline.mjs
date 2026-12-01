// 90-second Mystery Bunker film timeline ("Pintu di Bawah Karpet"):
// Multi-scene isometric cutaway with deterministic camera glides, typewriter tags,
// flickering lights, rotating reels, steaming coffee, trapdoor slam & blackout climax.
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadNarration, shrink } from "../kit/film-timeline.mjs";
import { boxOf } from "../view.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..");
const ASPECT = 540 / 960;
const { beats, B, word, narration } = loadNarration(ROOT, { firstWordAt: 0.45 });
const duration = +(B.b11.speechEnd + 0.8).toFixed(2);

const at = (id, text, nth = 0, d = 0) => +(word(id, text, nth).start + d).toFixed(3);

// Key story moments synced to exact spoken words
const tRumah = at("b0", "rumah");
const tKarpet = at("b1", "karpet");
const tKopong = at("b1", "kopong");
const tKusingkap = at("b2", "kusingkap");
const tJebakan = at("b2", "jebakan");
const tKubuka = at("b3", "kubuka");
const tTangga = at("b3", "tangga");
const tBunker = at("b3", "bunker");
const tBohlam = at("b4", "bohlam");
const tBerkedip = at("b4", "berkedip");
const tMeteran = at("b4", "meteran");
const tCakaran = at("b5", "cakaran");
const tDenah = at("b5", "denah");
const tPolaroid = at("b5", "polaroid");
const tSekering = at("b6", "sekering");
const tMeja = at("b6", "meja");
const tRadio = at("b7", "radio");
const tFrekuensi = at("b7", "frekuensi");
const tKaset = at("b8", "kaset");
const tLangkah1 = at("b8", "langkah", 0);
const tBrankas = at("b9", "brankas");
const tKopi = at("b9", "kopi");
const tMengepul = at("b9", "mengepul");
const tKertas = at("b10", "kertas");
const tTanggal = at("b10", "tanggal");
const tTerkunci = at("b10", "terkunci");
const tBerbalik = at("b11", "berbalik");
const tTerbanting = at("b11", "terbanting");
const tPadam = at("b11", "padam");
const tLangkah2 = at("b11", "langkah", 0);
const tPulang = at("b11", "pulang");

// Helper for 3D bounding boxes -> 2D camera viewBoxes
const box = (x0, y0, z0, x1, y1, z1) => [
  [x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0],
  [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1],
];
const nudge = (b, fx = 0.03, fy = 0) => [
  +(b[0] + b[2] * fx).toFixed(2),
  +(b[1] + b[3] * fy).toFixed(2),
  b[2],
  b[3],
];

const wholeBox = shrink(nudge(boxOf(box(0, 0, -5, 266, 240, 268), ASPECT, 0.02), 0.02), 0.78);
const livingBox = boxOf(box(8, 25, 148, 150, 232, 245), ASPECT, 0.05);
const rugBox = boxOf(box(32, 34, 148, 146, 152, 185), ASPECT, 0.06);
const trapBox = boxOf(box(48, 46, 136, 118, 116, 188), ASPECT, 0.08);
const ladderBox = boxOf(box(42, 46, 16, 128, 126, 168), ASPECT, 0.05);
const bulbBox = boxOf(box(130, 110, 62, 220, 194, 150), ASPECT, 0.05);
const wallCluesBox = nudge(boxOf(box(8, 102, 52, 42, 236, 124), ASPECT, 0.06), -0.06);
const polaroidBox = nudge(boxOf(box(8, 150, 62, 36, 238, 118), ASPECT, 0.06), -0.05);
const fuseBox = boxOf(box(176, 12, 40, 234, 65, 108), ASPECT, 0.07);
const deskWideBox = boxOf(box(130, 114, 52, 224, 198, 116), ASPECT, 0.05);
const radioBox = boxOf(box(138, 124, 66, 184, 164, 112), ASPECT, 0.08);
const cassetteBox = boxOf(box(140, 156, 66, 184, 194, 92), ASPECT, 0.09);
const safeBox = boxOf(box(208, 18, 12, 266, 76, 68), ASPECT, 0.07);
const coffeeNoteBox = boxOf(box(176, 140, 66, 220, 194, 106), ASPECT, 0.07);

// 10-scene dynamic camera choreography with smooth glides & push-ins
const view = [
  // Scene 1: Wide Hook & Living Room intro
  { t: 0, box: wholeBox },
  { t: tRumah, box: livingBox },
  { t: tKarpet - 0.1, box: shrink(livingBox, 0.90), ease: "linear" },

  // Scene 2: Red Rug & Hollow Floorboard
  { t: tKarpet, box: rugBox },
  { t: tKopong + 0.6, box: shrink(rugBox, 0.86), ease: "linear" },

  // Scene 3: Rug rolls back, Trapdoor & Rusted Padlock revealed
  { t: tKusingkap, box: trapBox },
  { t: tJebakan + 0.6, box: shrink(trapBox, 0.82), ease: "linear" },
  { t: tKubuka - 0.1, box: shrink(trapBox, 0.80), ease: "linear" },

  // Scene 4: Trapdoor opens & camera glides down the Iron Ladder
  { t: tKubuka + 0.4, box: trapBox },
  { t: tTangga, box: ladderBox },
  { t: tBunker + 0.8, box: shrink(ladderBox, 0.88), ease: "linear" },

  // Scene 5: Flickering Yellow Bulb & Impossible Power
  { t: tBohlam - 0.2, box: bulbBox },
  { t: tBerkedip + 0.4, box: shrink(bulbBox, 0.86), ease: "linear" },
  { t: tMeteran + 1.2, box: shrink(bulbBox, 0.82), ease: "linear" },

  // Scene 6: Concrete Wall Clues (Scratch Marks, House Blueprint, Polaroids)
  { t: tCakaran - 0.3, box: wallCluesBox },
  { t: tDenah, box: shrink(wallCluesBox, 0.88), ease: "linear" },
  { t: tPolaroid - 0.2, box: polaroidBox },
  { t: B.b5.speechEnd, box: shrink(polaroidBox, 0.88), ease: "linear" },

  // Scene 7: Active Fuse Box & Live Cable to Desk
  { t: tSekering - 0.3, box: fuseBox },
  { t: tSekering + 1.2, box: shrink(fuseBox, 0.86), ease: "linear" },
  { t: tMeja - 0.2, box: deskWideBox },
  { t: B.b6.speechEnd, box: shrink(deskWideBox, 0.90), ease: "linear" },

  // Scene 8: Vintage Radio & Spinning Cassette Deck
  { t: tRadio - 0.2, box: radioBox },
  { t: tFrekuensi + 0.8, box: shrink(radioBox, 0.84), ease: "linear" },
  { t: tKaset - 0.2, box: cassetteBox },
  { t: tLangkah1, box: shrink(cassetteBox, 0.82), ease: "linear" },
  { t: B.b8.speechEnd, box: shrink(cassetteBox, 0.86), ease: "linear" },

  // Scene 9: Open Iron Safe, Steaming Coffee & Today's Date Note
  { t: tBrankas - 0.2, box: safeBox },
  { t: tKopi - 0.3, box: coffeeNoteBox },
  { t: tMengepul + 0.5, box: shrink(coffeeNoteBox, 0.84), ease: "linear" },
  { t: tKertas, box: shrink(coffeeNoteBox, 0.88), ease: "linear" },
  { t: tTanggal, box: shrink(coffeeNoteBox, 0.78), ease: "linear" },
  { t: tTerkunci + 1.2, box: shrink(coffeeNoteBox, 0.84), ease: "linear" },

  // Scene 10: Climax Pullback, Trapdoor Slams Shut & Blackout Twist
  { t: tBerbalik - 0.2, box: wholeBox },
  { t: tTerbanting, box: shrink(wholeBox, 0.94), ease: "linear" },
  { t: tPadam, box: shrink(wholeBox, 0.90), ease: "linear" },
  { t: tPulang, box: shrink(wholeBox, 0.86), ease: "linear" },
  { t: duration, box: wholeBox },
];

// Physical object animations
const rugLift = [
  { t: 0, v: 0, ease: "hold" },
  { t: tKusingkap - 0.1, v: 0, ease: "hold" },
  { t: tKusingkap + 1.1, v: 1.0 },
  { t: duration, v: 1.0, ease: "hold" },
];

const padlockOpen = [
  { t: 0, v: 1.0, ease: "hold" }, // Padlock already mysteriously unlocked
];

const trapOpen = [
  { t: 0, v: 0, ease: "hold" },
  { t: tKubuka - 0.1, v: 0, ease: "hold" },
  { t: tKubuka + 1.0, v: 0.95 },
  { t: tTerbanting - 0.12, v: 0.95, ease: "hold" },
  { t: tTerbanting + 0.08, v: 0, ease: "linear" }, // Slams shut violently!
  { t: duration, v: 0, ease: "hold" },
];

const bulb = [
  { t: 0, v: 0.12, ease: "hold" },
  { t: tBohlam - 0.2, v: 0.12, ease: "hold" },
  { t: tBohlam + 0.35, v: 0.95 },
  { t: tPadam - 0.1, v: 0.95, ease: "hold" },
  { t: tPadam + 0.08, v: 0, ease: "linear" }, // Blackout!
  { t: duration, v: 0, ease: "hold" },
];

const stepPulse = [
  { t: 0, v: 0, ease: "hold" },
  { t: tLangkah2, v: 0, ease: "hold" },
  { t: tLangkah2 + 0.35, v: 1.0, ease: "linear" },
  { t: tLangkah2 + 0.9, v: 0.2, ease: "linear" },
  { t: tLangkah2 + 1.4, v: 1.0, ease: "linear" },
  { t: duration, v: 0, ease: "linear" },
];

const tension = [
  { t: 0, v: 12 },
  { t: tKopong, v: 24 },
  { t: tKusingkap, v: 36 },
  { t: tBohlam, v: 48 },
  { t: tCakaran, v: 62 },
  { t: tKaset, v: 76 },
  { t: tMengepul, v: 85 },
  { t: tTanggal, v: 92 },
  { t: tTerbanting, v: 99 },
  { t: duration, v: 100 },
];

const focus = [
  { t: 0, names: "" },
  { t: tKarpet, names: "rug" },
  { t: tJebakan, names: "trapdoor padlock" },
  { t: tTangga, names: "ladder" },
  { t: tBohlam, names: "" },
  { t: tCakaran, names: "scratches" },
  { t: tDenah, names: "blueprint" },
  { t: tPolaroid, names: "polaroid" },
  { t: tSekering, names: "fusebox" },
  { t: tMeja, names: "desk" },
  { t: tRadio, names: "radio" },
  { t: tKaset, names: "cassette" },
  { t: tBrankas, names: "safe" },
  { t: tKopi, names: "coffee" },
  { t: tKertas, names: "note" },
  { t: tTerbanting, names: "trapdoor" },
  { t: tPadam, names: "radio" },
];

const tags = [
  { t: 0, names: "" },
  { t: tJebakan, names: "trapdoor" },
  { t: tKubuka, names: "" },
  { t: tBohlam + 0.2, names: "bulb" },
  { t: tBohlam + 3.0, names: "" },
  { t: tCakaran - 0.1, names: "scratches" },
  { t: tDenah, names: "blueprint" },
  { t: tSekering - 1.5, names: "" },
  { t: tSekering - 0.2, names: "fusebox" },
  { t: tRadio - 1.2, names: "" },
  { t: tRadio - 0.1, names: "radio" },
  { t: tKaset - 0.1, names: "cassette" },
  { t: tBrankas - 2.2, names: "" },
  { t: tBrankas - 0.1, names: "safe" },
  { t: tKopi - 0.2, names: "coffee" },
  { t: tTanggal - 0.2, names: "note" },
  { t: tTerbanting - 0.3, names: "" },
];

const titles = [
  { t: 0, text: "Pintu Rahasia di *Bawah Karpet*" },
  { t: tBohlam, text: "Bunker 1984: *Listrik Masih Menyala*" },
  { t: tCakaran, text: "Jejak Misterius di *Dinding Beton*" },
  { t: tRadio, text: "Rekaman Suara *Langkah Kakimu*" },
  { t: tKopi, text: "Siapa yang *Baru Saja Pergi?*" },
  { t: tTerbanting, text: "Penghuninya *Baru Saja Pulang*" },
];

const modes = [
  { t: 0, text: "RUANG TAMU", kind: "idle" },
  { t: tKusingkap, text: "DITEMUKAN", kind: "warn" },
  { t: tBohlam, text: "LISTRIK AKTIF", kind: "warn" },
  { t: tCakaran, text: "ANOMALI TINGGI", kind: "hot" },
  { t: tTerbanting, text: "TERJEBAK!", kind: "hot" },
];

const stamps = [
  { t: tKopong, text: "KOPONG...", size: 0.85 },
  { t: tBohlam + 0.3, text: "MENYALA?!", kind: "info", size: 0.85 },
  { t: tLangkah1, text: "SUARA SAMA!", kind: "danger", size: 0.82 },
  { t: tMengepul, text: "MASIH HANGAT", kind: "danger", size: 0.78 },
  { t: tTerbanting, text: "BRAAAK!", kind: "danger", size: 1.08 },
];

const punch = [
  { t: 0, v: 0, ease: "hold" },
  { t: tTerbanting - 0.02, v: 0, ease: "hold" },
  { t: tTerbanting + 0.04, v: 0.14, ease: "linear" },
  { t: tTerbanting + 0.65, v: 0.05 },
  { t: tTerbanting + 1.8, v: 0 },
];

const shake = [
  { t: tKopong, a: 0.015, decay: 0.18 },
  { t: tBohlam + 0.2, a: 0.012, decay: 0.2 },
  { t: tTerbanting, a: 0.045, decay: 0.28 },
  { t: tLangkah2, a: 0.018, decay: 0.22 },
  { t: tLangkah2 + 1.0, a: 0.018, decay: 0.22 },
];

const flash = [
  { t: 0, v: 0, ease: "hold" },
  { t: tBohlam + 0.15, v: 0, ease: "hold" },
  { t: tBohlam + 0.25, v: 0.9, ease: "linear" },
  { t: tBohlam + 0.55, v: 0 },
  { t: tTerbanting - 0.02, v: 0, ease: "hold" },
  { t: tTerbanting + 0.03, v: 1.1, ease: "linear" },
  { t: tTerbanting + 0.35, v: 0 },
];

const dark = [
  { t: 0, v: 0.08, ease: "hold" },
  { t: tPadam - 0.1, v: 0.08, ease: "hold" },
  { t: tPadam + 0.25, v: 0.88, ease: "linear" },
  { t: duration, v: 0.88, ease: "hold" },
];

const sfx = [
  { t: 0, kind: "room", until: duration, gain: 0.35 },
  { t: tKopong, kind: "thunk", gain: 0.55 },
  { t: tKusingkap, kind: "slide", dur: 0.7, gain: 0.45 },
  { t: tKubuka, kind: "scrape", dur: 0.8, gain: 0.5 },
  { t: tBohlam + 0.1, kind: "klik", pitch: 1.15, gain: 0.65 },
  { t: tBohlam + 0.25, kind: "hum", until: tPadam, gain: 0.22 },
  { t: tCakaran, kind: "whoosh", dur: 0.65, gain: 0.4 },
  { t: tSekering, kind: "buzz", until: tBrankas, gain: 0.18 },
  { t: tKaset, kind: "klik", pitch: 0.85, gain: 0.55 },
  { t: tBrankas - 0.2, kind: "whoosh", dur: 0.6, gain: 0.4 },
  { t: tTanggal - 1.5, kind: "riser", until: tTerbanting, gain: 0.45 },
  { t: tTerbanting, kind: "impact", gain: 1.0 },
  { t: tTerbanting + 0.02, kind: "thunk", gain: 0.9 },
  { t: tPadam, kind: "powerdown", dur: 1.1, gain: 0.75 },
  { t: tLangkah2, kind: "thunk", gain: 0.5 },
  { t: tLangkah2 + 0.85, kind: "thunk", gain: 0.55 },
  { t: tLangkah2 + 1.7, kind: "thunk", gain: 0.65 },
];

// Atmospheric minor ambient bed (no upbeat dance kick/groove; calm tense pad + eerie arp + bright marimba shimmer)
const bed = {
  from: 0.4,
  to: tPadam,
  dropFrom: tPadam,
  dropTo: duration,
  pad: 0.48,
  groove: 0.0,
  arp: 0.26,
  bright: 0.16,
  duck: 0.55,
  fadeIn: 1.2,
  bpm: 74,
};

const timeline = {
  fps: 30,
  duration,
  narration,
  beats,
  view,
  rugLift,
  padlockOpen,
  trapOpen,
  bulb,
  stepPulse,
  tension,
  focus,
  tags,
  titles,
  modes,
  stamps,
  punch,
  shake,
  flash,
  dark,
  sfx,
  bed,
};

writeFileSync(join(HERE, "timeline.json"), JSON.stringify(timeline, null, 2));
console.log("wrote", join(HERE, "timeline.json"), "duration:", duration, "s (", Math.round(duration * 30), "frames )");
