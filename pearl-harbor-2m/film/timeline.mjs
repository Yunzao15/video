// 10-Scene Pearl Harbor 1941 Stickman Timeline (~2 minutes)
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadNarration, shrink } from "../kit/film-timeline.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..");
const { beats, B, word, narration } = loadNarration(ROOT, { firstWordAt: 0.45 });
const duration = +(B.b9.speechEnd + 1.0).toFixed(2);
const at = (id, text, nth = 0, d = 0) => +(word(id, text, nth).start + d).toFixed(3);

// 10 Scenes aligned 1-to-1 with Beats b0..b9
const scenes = [
  { t: 0, v: 0 },
  { t: B.b1.speechStart - 0.15, v: 1 },
  { t: B.b2.speechStart - 0.15, v: 2 },
  { t: B.b3.speechStart - 0.15, v: 3 },
  { t: B.b4.speechStart - 0.15, v: 4 },
  { t: B.b5.speechStart - 0.15, v: 5 },
  { t: B.b6.speechStart - 0.15, v: 6 },
  { t: B.b7.speechStart - 0.15, v: 7 },
  { t: B.b8.speechStart - 0.15, v: 8 },
  { t: B.b9.speechStart - 0.15, v: 9 },
];

const tTora = at("b3", "tora");
const tTorpedo = at("b4", "torpedo");
const tLedakan = at("b5", "ledakan");
const tRoosevelt = at("b9", "roosevelt");

const full = [0, 0, 540, 960];
const view = [
  // Scene 0: Slow push-in across calm Battleship Row
  { t: 0, box: [20, 40, 500, 889] },
  { t: B.b1.speechStart - 0.15, box: [60, 120, 420, 747] },
  // Scene 1: Zoom in onto radar screen & operator
  { t: B.b1.speechStart, box: [20, 40, 500, 889] },
  { t: B.b2.speechStart - 0.15, box: [65, 130, 410, 729] },
  // Scene 2: Pan slightly across 353 Japanese planes
  { t: B.b2.speechStart, box: [0, 20, 520, 924] },
  { t: B.b3.speechStart - 0.15, box: [35, 60, 470, 836] },
  // Scene 3: Tight focus on shocked sailor & flashing siren
  { t: B.b3.speechStart, box: [45, 70, 450, 800] },
  { t: tTora + 0.5, box: [90, 120, 380, 676] },
  // Scene 4: Track torpedo & USS Oklahoma tilting
  { t: B.b4.speechStart, box: [20, 60, 500, 889] },
  { t: B.b5.speechStart - 0.15, box: [50, 110, 440, 782] },
  // Scene 5: Pull back on massive USS Arizona explosion
  { t: B.b5.speechStart, box: [80, 130, 380, 676] },
  { t: tLedakan + 0.4, box: [10, 30, 520, 924] },
  // Scene 6: Pan with sprinting pilots on airfield
  { t: B.b6.speechStart, box: [15, 70, 480, 853] },
  { t: B.b7.speechStart - 0.15, box: [70, 100, 440, 782] },
  // Scene 7: Dynamic dogfight swoop
  { t: B.b7.speechStart, box: [20, 40, 490, 871] },
  { t: B.b8.speechStart - 0.15, box: [60, 80, 430, 764] },
  // Scene 8: Rescue boat & survivor in harbor
  { t: B.b8.speechStart, box: [30, 80, 480, 853] },
  { t: B.b9.speechStart - 0.15, box: [70, 130, 420, 747] },
  // Scene 9: Slow push-in on Roosevelt at podium
  { t: B.b9.speechStart, box: [20, 40, 500, 889] },
  { t: duration, box: [75, 110, 390, 693] },
];

const stamps = [
  { t: tTora, text: "TORA! TORA!", kind: "danger", size: 0.95 },
  { t: tLedakan, text: "BOOOOM!", kind: "danger", size: 1.05 },
];

const shake = [
  { t: tTora, a: 0.02, decay: 0.2 },
  { t: tTorpedo + 1.5, a: 0.025, decay: 0.25 },
  { t: tLedakan, a: 0.045, decay: 0.35 },
];

const flash = [
  { t: 0, v: 0, ease: "hold" },
  { t: tLedakan - 0.02, v: 0, ease: "hold" },
  { t: tLedakan + 0.04, v: 1.2, ease: "linear" },
  { t: tLedakan + 0.45, v: 0 },
];

const sfx = [
  { t: 0, kind: "room", until: B.b3.speechStart, gain: 0.35 },
  { t: B.b1.speechStart, kind: "beep", count: 4, freq: 1850, gain: 0.35 },
  { t: tTora, kind: "impact", gain: 0.75 },
  { t: tTorpedo + 1.5, kind: "impact", gain: 0.85 },
  { t: tLedakan, kind: "impact", gain: 1.0 },
  { t: tLedakan + 0.1, kind: "riser", until: tLedakan + 1.8, gain: 0.45 },
  { t: B.b7.speechStart, kind: "buzz", until: B.b8.speechStart, gain: 0.22 },
  { t: tRoosevelt, kind: "klik", gain: 0.4 },
];

const bed = {
  from: 0.3,
  to: duration - 0.5,
  pad: 0.46,
  groove: 0.0,
  arp: 0.24,
  bright: 0.14,
  duck: 0.54,
  fadeIn: 1.0,
  bpm: 78,
};

const timeline = { fps: 30, duration, narration, beats, scenes, view, stamps, shake, flash, sfx, bed };
writeFileSync(join(HERE, "timeline.json"), JSON.stringify(timeline, null, 2));
console.log("wrote", join(HERE, "timeline.json"), "duration:", duration, "s (", Math.round(duration * 30), "frames )");
