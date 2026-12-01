// 15-second Stickman Mystery Demo Timeline
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadNarration, shrink } from "../kit/film-timeline.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..");
const { beats, B, word, narration } = loadNarration(ROOT, { firstWordAt: 0.4 });
const duration = +(B.b2.speechEnd + 1.1).toFixed(2);
const at = (id, text, nth = 0, d = 0) => +(word(id, text, nth).start + d).toFixed(3);

const tJalan = at("b0", "jalan");
const tInjak = at("b0", "injak");
const tKopong = at("b0", "kopong");
const tKusingkap = at("b1", "kusingkap");
const tPintu = at("b1", "pintu");
const tBawah = at("b2", "bawah");
const tRadio = at("b2", "radio");
const tMenyala = at("b2", "menyala");

// Camera framing in 540x960 world space
const wideRoom = [15, 135, 480, 853];
const midTrap = [65, 195, 390, 693];
const zoomBunker = [35, 300, 420, 746];
const zoomRadio = [65, 380, 355, 631];

const view = [
  { t: 0, box: wideRoom },
  { t: tInjak, box: [20, 110, 500, 889], ease: "linear" },
  { t: tKopong, box: midTrap },
  { t: tKusingkap, box: midTrap },
  { t: tPintu + 0.6, box: shrink(midTrap, 0.90), ease: "linear" },
  { t: tBawah, box: zoomBunker },
  { t: tRadio, box: zoomRadio },
  { t: tMenyala + 0.6, box: shrink(zoomRadio, 0.90), ease: "linear" },
  { t: duration, box: zoomBunker },
];

// Stickman walks from left (x=100) to rug (x=255), stomps, pulls rug & trapdoor, peeks down, then startles
const smX = [
  { t: 0, v: 95 },
  { t: tInjak - 0.1, v: 245, ease: "linear" },
  { t: duration, v: 245, ease: "hold" },
];
const smWalk = [
  { t: 0, v: 0 },
  { t: tInjak - 0.1, v: 13.5, ease: "linear" },
  { t: duration, v: 13.5, ease: "hold" },
];
const smWalkAmp = [
  { t: 0, v: 1, ease: "hold" },
  { t: tInjak - 0.15, v: 1, ease: "hold" },
  { t: tInjak + 0.05, v: 0, ease: "linear" },
  { t: duration, v: 0, ease: "hold" },
];
const smStomp = [
  { t: 0, v: 0, ease: "hold" },
  { t: tInjak, v: 0, ease: "hold" },
  { t: tInjak + 0.25, v: 0.9, ease: "linear" },
  { t: tKopong - 0.05, v: 0, ease: "linear" },
  { t: duration, v: 0, ease: "hold" },
];
const stompRipple = [
  { t: 0, v: 0, ease: "hold" },
  { t: tKopong - 0.05, v: 0, ease: "hold" },
  { t: tKopong + 0.75, v: 1.0, ease: "linear" },
  { t: tKopong + 0.8, v: 0, ease: "hold" },
];
const smCrouch = [
  { t: 0, v: 0, ease: "hold" },
  { t: tKusingkap - 0.2, v: 0, ease: "hold" },
  { t: tKusingkap + 0.3, v: 0.85 },
  { t: tPintu + 0.5, v: 0.25 },
  { t: tBawah, v: 0.45 },
  { t: tMenyala + 0.5, v: 0.15 },
];
const smLean = [
  { t: 0, v: 8 },
  { t: tKusingkap, v: 24 },
  { t: tBawah, v: 32 },
  { t: tMenyala + 0.4, v: -6 },
];
const smReach = [
  { t: 0, v: 0, ease: "hold" },
  { t: tKusingkap - 0.1, v: 0, ease: "hold" },
  { t: tKusingkap + 0.25, v: 1.0 },
  { t: tPintu + 0.8, v: 0 },
];
const smAim = [
  { t: 0, v: 78 },
  { t: tKopong, v: 42 },
  { t: tPintu, v: 24 },
  { t: tBawah, v: 18 },
  { t: duration, v: 24 },
];
const smLookX = [
  { t: 0, v: 5 },
  { t: tKopong, v: 6 },
  { t: tPintu, v: 5 },
];
const smLookY = [
  { t: 0, v: 0 },
  { t: tKopong, v: 4 },
  { t: tBawah, v: 6 },
];
const smShock = [
  { t: 0, v: 0, ease: "hold" },
  { t: tKopong, v: 1, ease: "hold" },
  { t: tKusingkap, v: 0, ease: "hold" },
  { t: tPintu, v: 2, ease: "hold" },
  { t: duration, v: 2, ease: "hold" },
];
const smJump = [
  { t: 0, v: 0, ease: "hold" },
  { t: tMenyala + 0.35, v: 0, ease: "hold" },
  { t: tMenyala + 0.50, v: 26, ease: "linear" },
  { t: tMenyala + 0.72, v: 0, ease: "linear" },
  { t: duration, v: 0, ease: "hold" },
];
const rugLift = [
  { t: 0, v: 0, ease: "hold" },
  { t: tKusingkap - 0.1, v: 0, ease: "hold" },
  { t: tKusingkap + 0.8, v: 1.0 },
  { t: duration, v: 1.0, ease: "hold" },
];
const trapOpen = [
  { t: 0, v: 0, ease: "hold" },
  { t: tPintu - 0.25, v: 0, ease: "hold" },
  { t: tPintu + 0.55, v: 1.0 },
  { t: duration, v: 1.0, ease: "hold" },
];
const bulbOn = [
  { t: 0, v: 0.2, ease: "hold" },
  { t: tPintu, v: 0.95 },
  { t: duration, v: 1.0, ease: "hold" },
];

const stamps = [
  { t: tKopong, text: "KOPONG...", size: 0.85 },
  { t: tMenyala + 0.35, text: "MENYALA?!", kind: "danger", size: 0.9 },
];
const shake = [
  { t: tKopong, a: 0.018, decay: 0.18 },
  { t: tMenyala + 0.35, a: 0.025, decay: 0.22 },
];
const sfx = [
  { t: 0, kind: "room", until: duration, gain: 0.35 },
  { t: tKopong, kind: "thunk", gain: 0.7 },
  { t: tKusingkap, kind: "slide", dur: 0.6, gain: 0.45 },
  { t: tPintu, kind: "scrape", dur: 0.7, gain: 0.5 },
  { t: tBawah, kind: "hum", until: duration, gain: 0.24 },
  { t: tMenyala + 0.35, kind: "impact", gain: 0.75 },
];
const bed = {
  from: 0.2,
  to: duration - 0.3,
  pad: 0.42,
  groove: 0.0,
  arp: 0.24,
  bright: 0.14,
  duck: 0.52,
  fadeIn: 0.8,
  bpm: 76,
};

const timeline = {
  fps: 30,
  duration,
  narration,
  beats,
  view,
  smX,
  smWalk,
  smWalkAmp,
  smStomp,
  stompRipple,
  smCrouch,
  smLean,
  smReach,
  smAim,
  smLookX,
  smLookY,
  smShock,
  smJump,
  rugLift,
  trapOpen,
  bulbOn,
  stamps,
  shake,
  sfx,
  bed,
};

writeFileSync(join(HERE, "timeline.json"), JSON.stringify(timeline, null, 2));
console.log("wrote", join(HERE, "timeline.json"), "duration:", duration, "s (", Math.round(duration * 30), "frames )");
