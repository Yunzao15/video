import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { filmPage } from "./kit/film-page.mjs";
import { kitScript } from "./scripts/inline-kit.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const W = 540;
const H = 960;

const defs = `<defs>
  <linearGradient id="sunrise" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#1e2d4f"/>
    <stop offset="55%" stop-color="#e37c4d"/>
    <stop offset="100%" stop-color="#f7c873"/>
  </linearGradient>
  <linearGradient id="seaCalm" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#1c4a75"/>
    <stop offset="100%" stop-color="#0d233b"/>
  </linearGradient>
  <linearGradient id="warSky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#191d26"/>
    <stop offset="60%" stop-color="#4d2922"/>
    <stop offset="100%" stop-color="#8c4223"/>
  </linearGradient>
  <linearGradient id="lampCone" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#ffe580" stop-opacity="0.45"/>
    <stop offset="100%" stop-color="#ffe580" stop-opacity="0"/>
  </linearGradient>
  <radialGradient id="radarGlow" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="#1aff66" stop-opacity="0.38"/>
    <stop offset="100%" stop-color="#06210f" stop-opacity="1"/>
  </radialGradient>
</defs>`;

const shipSil = (x, y, s = 1, col = "#3b4452") => `<g transform="translate(${x},${y}) scale(${s})">
  <polygon points="0,0 180,0 165,24 15,24" fill="${col}" stroke="#090b10" stroke-width="2"/>
  <rect x="65" y="-32" width="44" height="32" fill="${col}" stroke="#090b10" stroke-width="2"/>
  <rect x="82" y="-52" width="10" height="20" fill="#2c333d" stroke="#090b10" stroke-width="1.8"/>
</g>`;

const palmTree = (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})">
  <path d="M0 0 Q-6 -26 4 -52" fill="none" stroke="#3b2818" stroke-width="5" stroke-linecap="round"/>
  <path d="M4 -52 Q-16 -62 -26 -46 M4 -52 Q-14 -72 6 -68 M4 -52 Q24 -64 30 -44 M4 -52 Q18 -46 22 -32" fill="none" stroke="#244a2a" stroke-width="4" stroke-linecap="round"/>
</g>`;

const scenes = `
  <!-- Scene 0: Calm Hawaii Sunrise & Battleship Row (3 ships + palm shore + coffee table) -->
  <g id="scene-0">
    <rect x="-100" y="-100" width="740" height="620" fill="url(#sunrise)"/>
    <circle cx="405" cy="425" r="56" fill="#ffe699" opacity="0.88"/>
    <polygon points="-60,520 90,390 210,520" fill="#2c3545"/>
    <polygon points="140,520 290,410 460,520" fill="#222a38"/>
    <!-- Island shoreline & palm trees -->
    <path d="M-40 520 Q30 495 110 520 Z" fill="#2c3b28"/>
    ${palmTree(24, 512, 0.85)}
    ${palmTree(64, 515, 0.7)}
    <rect x="-100" y="520" width="740" height="540" fill="url(#seaCalm)"/>
    <!-- Background Battleship Row -->
    ${shipSil(40, 518, 0.72, "#353e4a")}
    ${shipSil(340, 522, 0.68, "#313945")}
    <!-- Foreground Main Battleship -->
    <polygon points="85,555 445,555 420,595 110,595" fill="#46505e" stroke="#090b10" stroke-width="3"/>
    <rect x="195" y="495" width="90" height="60" fill="#545f70" stroke="#090b10" stroke-width="3"/>
    <rect x="225" y="455" width="18" height="40" fill="#3b4452" stroke="#090b10" stroke-width="2.5"/>
    <rect x="135" y="535" width="44" height="20" fill="#5e6a7d" stroke="#090b10" stroke-width="2.5"/>
    <line x1="135" y1="542" x2="90" y2="534" stroke="#090b10" stroke-width="4"/>
    <rect x="335" y="535" width="44" height="20" fill="#5e6a7d" stroke="#090b10" stroke-width="2.5"/>
    <line x1="379" y1="542" x2="424" y2="534" stroke="#090b10" stroke-width="4"/>
    <!-- Deck coffee table & pot -->
    <rect x="292" y="538" width="28" height="4" fill="#6b4423" stroke="#090b10" stroke-width="1.5"/>
    <line x1="306" y1="542" x2="306" y2="555" stroke="#472d16" stroke-width="3"/>
    <rect x="301" y="528" width="10" height="10" rx="2" fill="#c7ccd4" stroke="#090b10" stroke-width="1.5"/>
  </g>

  <!-- Scene 1: Opana Radar Station (Map board + desk lamp + chairs + wired phone) -->
  <g id="scene-1" style="display:none">
    <rect x="-100" y="-100" width="740" height="1160" fill="#12171f"/>
    <!-- Oahu Map Board on Wall -->
    <rect x="35" y="135" width="125" height="82" fill="#d4ccb8" stroke="#4f331d" stroke-width="4"/>
    <path d="M62 175 Q92 152 122 170 Q132 194 98 202 Q68 198 62 175 Z" fill="#88a382" stroke="#2c3829" stroke-width="1.5"/>
    <circle cx="96" cy="186" r="4" fill="none" stroke="#c92a2a" stroke-width="2"/>
    <!-- Radar Console -->
    <rect x="45" y="230" width="450" height="310" rx="12" fill="#1e2530" stroke="#090b10" stroke-width="4"/>
    <circle cx="270" cy="385" r="124" fill="url(#radarGlow)" stroke="#384457" stroke-width="8"/>
    <circle cx="270" cy="385" r="82" fill="none" stroke="#1b6b38" stroke-width="1.5"/>
    <circle cx="270" cy="385" r="41" fill="none" stroke="#1b6b38" stroke-width="1.5"/>
    <line x1="146" y1="385" x2="394" y2="385" stroke="#1b6b38" stroke-width="1.5"/>
    <line x1="270" y1="261" x2="270" y2="509" stroke="#1b6b38" stroke-width="1.5"/>
    <!-- Desk Lamp & Telephone Base -->
    <rect x="20" y="610" width="500" height="28" fill="#3f4654" stroke="#090b10" stroke-width="3"/>
    <polygon points="445,542 405,610 485,610" fill="url(#lampCone)"/>
    <path d="M445 610 L460 560 L442 542" fill="none" stroke="#636b78" stroke-width="4"/>
    <polygon points="432,542 454,542 448,530 438,530" fill="#2c4f3b" stroke="#090b10" stroke-width="2"/>
    <rect x="332" y="592" width="36" height="18" rx="3" fill="#23262e" stroke="#090b10" stroke-width="2"/>
    <!-- Operator Chairs -->
    <rect x="148" y="588" width="34" height="8" fill="#2c313b" stroke="#090b10" stroke-width="2"/>
    <line x1="165" y1="596" x2="165" y2="635" stroke="#2c313b" stroke-width="5"/>
  </g>

  <!-- Scene 2: 353 Japanese Planes + Aircraft Carrier + Admiral Yamamoto -->
  <g id="scene-2" style="display:none">
    <rect x="-100" y="-100" width="740" height="1160" fill="#1c2a42"/>
    <rect x="-100" y="660" width="740" height="400" fill="#102540"/>
    <!-- Distant Japanese Aircraft Carrier -->
    <polygon points="150,670 430,670 400,705 180,705" fill="#353c47" stroke="#090b10" stroke-width="2.5"/>
    <rect x="135" y="660" width="305" height="10" fill="#4f5661" stroke="#090b10" stroke-width="2"/>
    <rect x="330" y="620" width="36" height="40" fill="#424954" stroke="#090b10" stroke-width="2"/>
    <ellipse cx="140" cy="540" rx="220" ry="50" fill="#d9e2f2" opacity="0.18"/>
    <ellipse cx="420" cy="590" rx="260" ry="60" fill="#d9e2f2" opacity="0.22"/>
  </g>

  <!-- Scene 3: 07:55 AM Tora! Tora! Tora! + Control Tower & Deck -->
  <g id="scene-3" style="display:none">
    <rect x="-100" y="-100" width="740" height="620" fill="url(#sunrise)"/>
    <rect x="-100" y="520" width="740" height="540" fill="url(#seaCalm)"/>
    <!-- Harbor Watchtower & Crane -->
    <rect x="360" y="280" width="84" height="240" fill="#3a4252" stroke="#090b10" stroke-width="3"/>
    <rect x="345" y="250" width="114" height="36" fill="#4f586b" stroke="#090b10" stroke-width="3"/>
    <line x1="65" y1="520" x2="90" y2="380" stroke="#2c3340" stroke-width="6"/>
    <line x1="90" y1="380" x2="155" y2="395" stroke="#2c3340" stroke-width="4"/>
    <!-- Foreground Ship Deck -->
    <polygon points="40,520 340,520 315,575 65,575" fill="#46505e" stroke="#090b10" stroke-width="3"/>
    <rect x="95" y="475" width="60" height="45" fill="#545f70" stroke="#090b10" stroke-width="2.5"/>
  </g>

  <!-- Scene 4: Torpedo Attack on USS Oklahoma + Background Ships & Dock Crane -->
  <g id="scene-4" style="display:none">
    <rect x="-100" y="-100" width="740" height="600" fill="url(#warSky)"/>
    <rect x="-100" y="500" width="740" height="560" fill="#143252"/>
    ${shipSil(20, 495, 0.72, "#2d3540")}
    ${shipSil(365, 498, 0.65, "#2d3540")}
    <line x1="455" y1="500" x2="480" y2="350" stroke="#1e232b" stroke-width="6"/>
    <line x1="480" y1="350" x2="420" y2="368" stroke="#1e232b" stroke-width="4"/>
  </g>

  <!-- Scene 5: USS Arizona Magazine Explosion + Neighboring Ship & AA Turret -->
  <g id="scene-5" style="display:none">
    <rect x="-100" y="-100" width="740" height="600" fill="#211618"/>
    <rect x="-100" y="500" width="740" height="560" fill="#102238"/>
    ${shipSil(380, 510, 0.72, "#2f3742")}
    <polygon points="65,540 445,540 415,595 95,595" fill="#3a414d" stroke="#090b10" stroke-width="3"/>
    <rect x="175" y="475" width="95" height="65" fill="#474f5e" stroke="#090b10" stroke-width="3"/>
    <!-- AA Turret -->
    <rect x="330" y="520" width="38" height="20" fill="#586375" stroke="#090b10" stroke-width="2.5"/>
    <line x1="350" y1="520" x2="385" y2="475" stroke="#090b10" stroke-width="4.5"/>
  </g>

  <!-- Scene 6: Wheeler & Hickam Airfield (ATC Tower + Hangar + Sandbags + Fuel Truck + P-40s) -->
  <g id="scene-6" style="display:none">
    <rect x="-100" y="-100" width="740" height="610" fill="url(#warSky)"/>
    <!-- ATC Tower -->
    <rect x="415" y="295" width="54" height="215" fill="#3f4652" stroke="#090b10" stroke-width="3"/>
    <rect x="400" y="265" width="84" height="32" fill="#525b6b" stroke="#090b10" stroke-width="3"/>
    <rect x="408" y="271" width="68" height="16" fill="#2b425c"/>
    <!-- Hangar & Sandbags -->
    <path d="M18 510 L18 380 Q110 330 202 380 L202 510 Z" fill="#464d59" stroke="#090b10" stroke-width="3"/>
    <ellipse cx="235" cy="508" rx="22" ry="9" fill="#9c8964" stroke="#090b10" stroke-width="2"/>
    <ellipse cx="268" cy="508" rx="22" ry="9" fill="#8c7a56" stroke="#090b10" stroke-width="2"/>
    <!-- Fuel Truck -->
    <rect x="285" y="478" width="66" height="28" rx="5" fill="#6b342b" stroke="#090b10" stroke-width="2.5"/>
    <circle cx="300" cy="508" r="7" fill="#181a20"/>
    <circle cx="338" cy="508" r="7" fill="#181a20"/>
    <!-- Runway -->
    <rect x="-100" y="510" width="740" height="550" fill="#2e333b"/>
    <line x1="-50" y1="620" x2="590" y2="620" stroke="#a69a74" stroke-width="4" stroke-dasharray="28 22"/>
  </g>

  <!-- Scene 7: Air Dogfight & AA Battleship Below -->
  <g id="scene-7" style="display:none">
    <rect x="-100" y="-100" width="740" height="1160" fill="#212838"/>
    <rect x="-100" y="740" width="740" height="320" fill="#102136"/>
    ${shipSil(160, 742, 1.15, "#38414f")}
  </g>

  <!-- Scene 8: Aftermath (Burning Harbor Warehouses + Sinking Ship + Water) -->
  <g id="scene-8" style="display:none">
    <rect x="-100" y="-100" width="740" height="600" fill="#1b1c22"/>
    <rect x="28" y="415" width="95" height="85" fill="#2c2f38" stroke="#090b10" stroke-width="2.5"/>
    <rect x="405" y="430" width="110" height="70" fill="#262930" stroke="#090b10" stroke-width="2.5"/>
    <rect x="-100" y="500" width="740" height="560" fill="#0e1a29"/>
  </g>

  <!-- Scene 9: Roosevelt Speech + World Map + Congress Silhouettes -->
  <g id="scene-9" style="display:none">
    <rect x="-100" y="-100" width="740" height="1160" fill="#141824"/>
    <!-- World Map Board -->
    <rect x="35" y="210" width="115" height="78" fill="#d4ccb8" stroke="#4f331d" stroke-width="3.5"/>
    <path d="M50 242 Q75 225 90 250 Q70 270 50 242 Z M105 235 Q130 225 138 260 Q115 268 105 235 Z" fill="#637d5e"/>
    <!-- Podium -->
    <rect x="175" y="555" width="190" height="145" fill="#4f331d" stroke="#090b10" stroke-width="3.5"/>
    <circle cx="270" cy="605" r="22" fill="#d4b35f" stroke="#090b10" stroke-width="2"/>
  </g>
`;

const svg = `<svg class="ph-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Animasi stickman sejarah serangan Pearl Harbor 1941">${defs}${scenes}<g data-dyn="anim"></g></svg>`;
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
    title: "Pearl Harbor 1941",
    theme: "dark",
    stage: { w: 540, h: 960 },
    band: [0, 960],
  });
  writeFileSync(join(HERE, "film", "film.html"), html);
  console.log("wrote", join(HERE, "film", "film.html"));
}
