import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { filmPage } from "./kit/film-page.mjs";
import { kitScript } from "./scripts/inline-kit.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const W = 540;
const H = 960;

// 2D Comic/Noir Mystery Room + Cutaway Underground Bunker Scene
const defs = `<defs>
  <linearGradient id="flashCone" x1="0" y1="0" x2="1" y2="0.4">
    <stop offset="0%" stop-color="#fff1a8" stop-opacity="0.95"/>
    <stop offset="100%" stop-color="#fff1a8" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="bulbCone" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#ffe580" stop-opacity="0.9"/>
    <stop offset="100%" stop-color="#ffe580" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="moonBeam" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stop-color="#7c9cd6" stop-opacity="0.22"/>
    <stop offset="100%" stop-color="#7c9cd6" stop-opacity="0"/>
  </linearGradient>
</defs>`;

const livingRoom = `
  <!-- Full-bleed dark room wall & subterranean earth backdrop -->
  <rect x="-200" y="-200" width="940" height="674" fill="#171b24"/>
  <rect x="-200" y="490" width="940" height="720" fill="#13161d"/>
  <rect x="52" y="195" width="96" height="124" rx="4" fill="#23324d" stroke="#0b0d12" stroke-width="4"/>
  <line x1="100" y1="195" x2="100" y2="319" stroke="#0b0d12" stroke-width="3.5"/>
  <line x1="52" y1="257" x2="148" y2="257" stroke="#0b0d12" stroke-width="3.5"/>
  <polygon points="52,195 148,195 270,474 85,474" fill="url(#moonBeam)"/>

  <!-- Framed picture & old sofa on left -->
  <rect x="215" y="218" width="64" height="48" fill="#3a281a" stroke="#0b0d12" stroke-width="3"/>
  <rect x="223" y="226" width="48" height="32" fill="#c7bfb0"/>
  <rect x="34" y="392" width="132" height="68" rx="10" fill="#46544d" stroke="#0b0d12" stroke-width="3"/>
  <rect x="30" y="422" width="22" height="42" rx="6" fill="#3b4741" stroke="#0b0d12" stroke-width="3"/>
  <rect x="148" y="422" width="22" height="42" rx="6" fill="#3b4741" stroke="#0b0d12" stroke-width="3"/>
  <rect x="46" y="460" width="10" height="14" fill="#2b1b10"/>
  <rect x="148" y="460" width="10" height="14" fill="#2b1b10"/>

  <!-- Hardwood floor with trapdoor opening gap x=262..374 -->
  <rect x="0" y="474" width="262" height="16" fill="#6b4223" stroke="#090b10" stroke-width="2.5"/>
  <rect x="374" y="474" width="166" height="16" fill="#6b4223" stroke="#090b10" stroke-width="2.5"/>
`;

const bunkerCutaway = `
  <!-- Concrete ceiling slab & bunker room -->
  <rect x="0" y="490" width="262" height="16" fill="#4a4e57" stroke="#090b10" stroke-width="2.5"/>
  <rect x="374" y="490" width="166" height="16" fill="#4a4e57" stroke="#090b10" stroke-width="2.5"/>
  <rect x="26" y="506" width="488" height="320" fill="#22262e" stroke="#090b10" stroke-width="3"/>
  <!-- Concrete wall panel lines -->
  <line x1="140" y1="506" x2="140" y2="826" stroke="#181a20" stroke-width="2"/>
  <line x1="390" y1="506" x2="390" y2="826" stroke="#181a20" stroke-width="2"/>
  <rect x="18" y="826" width="504" height="22" fill="#3a3d45" stroke="#090b10" stroke-width="3"/>

  <!-- Polaroids & scratches on left concrete wall -->
  <rect x="52" y="570" width="32" height="40" fill="#e5dec9" stroke="#090b10" stroke-width="2"/>
  <rect x="57" y="575" width="22" height="22" fill="#252830"/>
  <rect x="92" y="582" width="32" height="40" fill="#e5dec9" stroke="#090b10" stroke-width="2"/>
  <rect x="97" y="587" width="22" height="22" fill="#252830"/>
  <path d="M114 662 L120 710 M122 664 L128 712 M130 660 L136 708" stroke="#101216" stroke-width="2.2" stroke-linecap="round"/>

  <!-- Iron ladder descending from trapdoor -->
  <line x1="294" y1="480" x2="294" y2="826" stroke="#6c3a23" stroke-width="6"/>
  <line x1="342" y1="480" x2="342" y2="826" stroke="#6c3a23" stroke-width="6"/>
  ${Array.from({ length: 10 }, (_, i) => `<line x1="294" y1="${512 + i * 32}" x2="342" y2="${512 + i * 32}" stroke="#874b2e" stroke-width="5" stroke-linecap="round"/>`).join("")}

  <!-- Wooden Bunker Desk + Vintage Radio + Coffee Mug -->
  <rect x="136" y="742" width="136" height="12" rx="2" fill="#704523" stroke="#090b10" stroke-width="2.5"/>
  <rect x="146" y="754" width="10" height="72" fill="#523117" stroke="#090b10" stroke-width="2"/>
  <rect x="252" y="754" width="10" height="72" fill="#523117" stroke="#090b10" stroke-width="2"/>

  <!-- Vintage Radio with green screen -->
  <rect x="152" y="694" width="60" height="48" rx="4" fill="#5c381c" stroke="#090b10" stroke-width="2.5"/>
  <line x1="162" y1="694" x2="148" y2="656" stroke="#9aa0ab" stroke-width="2.5" stroke-linecap="round"/>
  <rect x="159" y="702" width="46" height="18" rx="2" fill="#0d2b16" stroke="#090b10" stroke-width="1.8"/>
  <g data-dyn="radioWave"></g>
  <circle cx="196" cy="730" r="4" fill="#d4c398"/>
  <circle cx="184" cy="730" r="4" fill="#d4c398"/>

  <!-- Ceramic Coffee Mug -->
  <rect x="226" y="718" width="22" height="24" rx="2" fill="#e6e2d8" stroke="#090b10" stroke-width="2"/>
  <path d="M248 723 Q256 723 256 730 Q256 737 248 737" fill="none" stroke="#e6e2d8" stroke-width="3.5"/>
  <g data-dyn="steam"></g>

  <!-- Safe on far right -->
  <rect x="412" y="726" width="76" height="100" rx="4" fill="#464b54" stroke="#090b10" stroke-width="3"/>
  <rect x="422" y="736" width="56" height="80" fill="#181a20"/>
  <circle cx="464" cy="776" r="10" fill="#8d939e" stroke="#090b10" stroke-width="2"/>
  <g data-dyn="bunkerLight"></g>
`;

const svgBody = [
  defs,
  livingRoom,
  bunkerCutaway,
  `<g data-dyn="trapdoor"></g>`,
  `<g data-dyn="rug"></g>`,
  `<g data-dyn="fx"></g>`,
  `<g data-dyn="stickman"></g>`,
].join("");

const svg = `<svg class="sm-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Animasi stickman menemukan bunker rahasia">${svgBody}</svg>`;
const css = readFileSync(join(HERE, "figure.css"), "utf8");
const filmCss = css + "\n" + readFileSync(join(HERE, "film-figure.css"), "utf8");
const script = `${kitScript()}\n${readFileSync(join(HERE, "live.js"), "utf8")}`;

const timelinePath = join(HERE, "film", "timeline.json");
if (existsSync(timelinePath)) {
  const timeline = JSON.parse(readFileSync(timelinePath, "utf8"));
  const html = filmPage({
    svg,
    script,
    timeline,
    css: filmCss,
    unit: "",
    tags: [],
    endText: "",
    title: "Stickman Demo",
    theme: "dark",
    stage: { w: 540, h: 960 },
  });
  writeFileSync(join(HERE, "film", "film.html"), html);
  console.log("wrote", join(HERE, "film", "film.html"));
}
