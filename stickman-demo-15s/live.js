// Articulated Stickman + Mystery Room & Bunker cutaway renderer
const svg = document.querySelector(".sm-svg");
const dyn = (name) => svg.querySelector(`[data-dyn="${name}"]`);
const D = {
  rug: dyn("rug"),
  trapdoor: dyn("trapdoor"),
  bunkerLight: dyn("bunkerLight"),
  radioWave: dyn("radioWave"),
  steam: dyn("steam"),
  stickman: dyn("stickman"),
  fx: dyn("fx"),
};

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const lerp = (a, b, f) => a + (b - a) * f;
const DEG = Math.PI / 180;

function seg(x0, y0, len, deg) {
  return [x0 + len * Math.sin(deg * DEG), y0 + len * Math.cos(deg * DEG)];
}

function drawStickman(p) {
  const {
    x = 180,
    y = 472, // ground foot y
    crouch = 0, // 0..1 lowers hip
    lean = 6,   // torso forward angle deg
    walk = 0,   // phase for legs/arms
    walkAmp = 0,
    stomp = 0,  // 0..1 right leg lifts & slams down
    armReach = 0, // 0..1 reaches forward/down to pull rug/door
    aimDeg = 72, // flashlight angle deg (0=down, 90=right)
    lookX = 4,
    lookY = 0,
    shock = 0,   // 0=normal, 1=curious ?, 2=shocked !
    jump = 0,    // vertical jump offset
    t = 0,
  } = p;

  const hipY = y - 66 + crouch * 26 - jump;
  const hipX = x;
  const shoulder = [hipX + 46 * Math.sin(lean * DEG), hipY - 46 * Math.cos(lean * DEG)];
  const [sx, sy] = shoulder;
  const headCenter = [sx + Math.sin(lean * DEG) * 18, sy - 20];
  const [hx, hy] = headCenter;

  // Legs (2 segments each: thigh 34, shin 34)
  const stride = Math.sin(walk) * 26 * walkAmp;
  const liftL = Math.max(0, -Math.cos(walk)) * 8 * walkAmp;
  const liftR = Math.max(0, Math.cos(walk)) * 8 * walkAmp + stomp * 24;

  const footL = [hipX - 10 - stride, y - liftL - jump];
  const footR = [hipX + 12 + stride + stomp * 12, y - liftR - jump];

  // Simple natural knee bend
  const kneeL = [(hipX + footL[0]) / 2 + 8 + crouch * 14, (hipY + footL[1]) / 2 - 4];
  const kneeR = [(hipX + footR[0]) / 2 + 12 + crouch * 16, (hipY + footR[1]) / 2 - 5];

  // Back arm (left arm: either swing or reach to pull rug/trapdoor)
  const reachAngle = lerp(-20 * walkAmp * Math.sin(walk), 58, armReach);
  const elbowL = seg(sx, sy, 24, reachAngle);
  const handL = seg(elbowL[0], elbowL[1], 24, reachAngle + 28 * (1 - armReach));

  // Front arm (right arm holding flashlight)
  const fAng = aimDeg - 15;
  const elbowR = seg(sx, sy, 23, fAng);
  const handR = seg(elbowR[0], elbowR[1], 23, aimDeg + 6);

  // Flashlight geometry & light cone
  const flDirX = Math.sin(aimDeg * DEG);
  const flDirY = Math.cos(aimDeg * DEG);
  const flTipX = handR[0] + flDirX * 16;
  const flTipY = handR[1] + flDirY * 16;
  const perpX = -flDirY;
  const perpY = flDirX;
  const coneLen = 215;
  const coneW = 68;
  const c1x = flTipX + flDirX * coneLen + perpX * coneW;
  const c1y = flTipY + flDirY * coneLen + perpY * coneW;
  const c2x = flTipX + flDirX * coneLen - perpX * coneW;
  const c2y = flTipY + flDirY * coneLen - perpY * coneW;

  const pathSegs = [
    `M${hipX} ${hipY} L${kneeL[0].toFixed(1)} ${kneeL[1].toFixed(1)} L${footL[0].toFixed(1)} ${footL[1].toFixed(1)}`,
    `M${hipX} ${hipY} L${kneeR[0].toFixed(1)} ${kneeR[1].toFixed(1)} L${footR[0].toFixed(1)} ${footR[1].toFixed(1)}`,
    `M${hipX} ${hipY} L${sx.toFixed(1)} ${sy.toFixed(1)}`,
    `M${sx.toFixed(1)} ${sy.toFixed(1)} L${elbowL[0].toFixed(1)} ${elbowL[1].toFixed(1)} L${handL[0].toFixed(1)} ${handL[1].toFixed(1)}`,
    `M${sx.toFixed(1)} ${sy.toFixed(1)} L${elbowR[0].toFixed(1)} ${elbowR[1].toFixed(1)} L${handR[0].toFixed(1)} ${handR[1].toFixed(1)}`,
  ].join(" ");

  // Eyes & Brows
  const eyeR = shock >= 2 ? 3.2 : 2.3;
  const browY = hy - 7 - (shock >= 1 ? 3 : 0);
  const comicPop = shock === 1
    ? `<text class="sm-comic" x="${(hx + 22).toFixed(1)}" y="${(hy - 22 + Math.sin(t * 10) * 2).toFixed(1)}">?</text>`
    : shock === 2
      ? `<text class="sm-comic danger" x="${(hx + 22).toFixed(1)}" y="${(hy - 22 + Math.sin(t * 18) * 2.5).toFixed(1)}">!!</text>`
      : "";

  return `
    <polygon points="${flTipX.toFixed(1)},${flTipY.toFixed(1)} ${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)}" fill="url(#flashCone)" opacity="0.32"/>
    <path class="sm-halo" d="${pathSegs}"/>
    <path class="sm-limb" d="${pathSegs}"/>
    <line x1="${handR[0].toFixed(1)}" y1="${handR[1].toFixed(1)}" x2="${flTipX.toFixed(1)}" y2="${flTipY.toFixed(1)}" stroke="#090b10" stroke-width="10" stroke-linecap="round"/>
    <line x1="${handR[0].toFixed(1)}" y1="${handR[1].toFixed(1)}" x2="${flTipX.toFixed(1)}" y2="${flTipY.toFixed(1)}" stroke="#5c667a" stroke-width="6" stroke-linecap="round"/>
    <circle class="sm-flash-lens" cx="${flTipX.toFixed(1)}" cy="${flTipY.toFixed(1)}" r="3.5"/>
    <circle class="sm-head-fill" cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="18"/>
    <circle class="sm-eye" cx="${(hx + lookX - 3.5).toFixed(1)}" cy="${(hy + lookY - 1).toFixed(1)}" r="${eyeR}"/>
    <circle class="sm-eye" cx="${(hx + lookX + 5.5).toFixed(1)}" cy="${(hy + lookY - 1).toFixed(1)}" r="${eyeR}"/>
    <path class="sm-brow" d="M${(hx + lookX - 7).toFixed(1)} ${browY.toFixed(1)} L${(hx + lookX - 1).toFixed(1)} ${(browY + (shock === 1 ? -2 : 1)).toFixed(1)} M${(hx + lookX + 3).toFixed(1)} ${(browY + (shock === 1 ? 1 : -1)).toFixed(1)} L${(hx + lookX + 9).toFixed(1)} ${(browY - (shock === 2 ? 2 : 0)).toFixed(1)}"/>
    ${comicPop}
  `;
}

function render(s) {
  const { t, rugLift, trapOpen, stompRipple, bulbOn } = s;

  // Red carpet pulling back to right side
  const rugX = 248 + rugLift * 105;
  const rugW = Math.max(18, 175 - rugLift * 105);
  const roll = rugLift > 0.05
    ? `<ellipse cx="${rugX.toFixed(1)}" cy="466" rx="11" ry="11" fill="#8f2128" stroke="#090b10" stroke-width="2.5"/>`
    : "";
  D.rug.innerHTML = `
    <rect x="${rugX.toFixed(1)}" y="468" width="${rugW.toFixed(1)}" height="9" rx="2" fill="#b82c35" stroke="#090b10" stroke-width="2.2"/>
    ${roll}
  `;

  // Wooden trapdoor hinged at x=262, y=474 rotating open upward-left
  const ang = -trapOpen * 95;
  D.trapdoor.innerHTML = `
    <g transform="translate(262,475) rotate(${ang.toFixed(1)})">
      <rect x="0" y="-4" width="112" height="10" rx="2" fill="#704523" stroke="#090b10" stroke-width="2.5"/>
      <circle cx="96" cy="-5" r="4" fill="none" stroke="#9aa0ab" stroke-width="2.5"/>
    </g>
  `;

  // Bunker hanging bulb & warm glow
  const flick = bulbOn * (0.85 + 0.15 * Math.sin(t * 27));
  D.bunkerLight.innerHTML = `
    <line x1="215" y1="494" x2="215" y2="562" stroke="#181b22" stroke-width="2.5"/>
    <circle cx="215" cy="566" r="6" fill="#ffe885" stroke="#090b10" stroke-width="2"/>
    <polygon points="215,566 105,745 325,745" fill="url(#bulbCone)" opacity="${(flick * 0.25).toFixed(3)}"/>
    <circle cx="215" cy="566" r="24" fill="#ffe885" opacity="${(flick * 0.28).toFixed(3)}"/>
  `;

  // Animated green waveform inside radio dial
  const pts = [];
  for (let i = 0; i <= 16; i++) {
    const wx = 160 + (i / 16) * 44;
    const wy = 711 + Math.sin(t * 16 + i * 1.4) * 4.2;
    pts.push(`${i ? "L" : "M"}${wx.toFixed(1)} ${wy.toFixed(1)}`);
  }
  const nx = 164 + (0.5 + 0.35 * Math.sin(t * 1.8)) * 36;
  D.radioWave.innerHTML = `
    <path d="${pts.join(" ")}" fill="none" stroke="#4dff8f" stroke-width="1.8"/>
    <line x1="${nx.toFixed(1)}" y1="704" x2="${nx.toFixed(1)}" y2="718" stroke="#ff4c3b" stroke-width="2"/>
  `;

  // Coffee steam wisps
  const steam = [];
  for (let i = 0; i < 3; i++) {
    const p = [];
    for (let k = 0; k <= 8; k++) {
      const f = k / 8;
      const sx = 237 + (i - 1) * 4 + Math.sin(t * 3 + i * 2 + f * 4) * (2.5 + f * 4);
      const sy = 716 - f * 28;
      p.push(`${k ? "L" : "M"}${sx.toFixed(1)} ${sy.toFixed(1)}`);
    }
    steam.push(`<path class="sm-steam" d="${p.join(" ")}" stroke-width="${(2.2 - i * 0.4).toFixed(1)}" opacity="${(0.5 - i * 0.1).toFixed(2)}"/>`);
  }
  D.steam.innerHTML = steam.join("");

  // Hollow thump sound ripple
  D.fx.innerHTML = stompRipple > 0.02
    ? `<ellipse class="sm-ripple" cx="285" cy="474" rx="${(12 + stompRipple * 48).toFixed(1)}" ry="${(4 + stompRipple * 14).toFixed(1)}" opacity="${(1 - stompRipple).toFixed(2)}"/>`
    : "";

  // Stickman pose
  D.stickman.innerHTML = drawStickman(s);
}

var FIGURE = {
  frame(t, K) {
    const val = (name, fb = 0) => (TIMELINE[name]?.length ? K.interp(TIMELINE[name], t, "v") : fb);
    const s = {
      t,
      x: val("smX", 110),
      y: 472,
      crouch: val("smCrouch", 0),
      lean: val("smLean", 6),
      walk: val("smWalk", 0),
      walkAmp: val("smWalkAmp", 0),
      stomp: val("smStomp", 0),
      armReach: val("smReach", 0),
      aimDeg: val("smAim", 74),
      lookX: val("smLookX", 5),
      lookY: val("smLookY", 0),
      shock: Math.round(val("smShock", 0)),
      jump: val("smJump", 0),
      rugLift: val("rugLift", 0),
      trapOpen: val("trapOpen", 0),
      stompRipple: val("stompRipple", 0),
      bulbOn: val("bulbOn", 1),
    };
    render(s);
    return { value: "", info: { x: Math.round(s.x), trapOpen: +s.trapOpen.toFixed(2) } };
  },
  anchor() {
    return { at: [0, 0, 0], side: 1 };
  },
  series: [],
};

// Static preview fallback if opened directly
if (!document.querySelector("[data-film]")) {
  render({ t: 0, x: 220, crouch: 0.2, lean: 14, aimDeg: 45, rugLift: 1, trapOpen: 1, stompRipple: 0, bulbOn: 1, shock: 2 });
}
