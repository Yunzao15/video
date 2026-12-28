// Fluid, multi-object 10-Scene Stickman Pearl Harbor 1941 animation engine
const svg = document.querySelector(".ph-svg");
const animLayer = svg.querySelector('[data-dyn="anim"]');
const sceneEls = Array.from({ length: 10 }, (_, i) => svg.querySelector(`#scene-${i}`));
const DEG = Math.PI / 180;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

function stickman({
  x, y, scale = 1, lean = 0, crouch = 0,
  walk = 0, walkAmp = 0,
  armLAng = -30, elbowL = -20,
  armRAng = 35, elbowR = 25,
  lookX = 3, lookY = 0, shock = 0, hat = "", t = 0,
  prop = "" // "mug" | "phone" | "binoc" | "ring"
}) {
  const breathe = Math.sin(t * 3.2 + x * 0.1) * 1.4 * scale;
  const hipY = y - (48 - crouch * 14) * scale + breathe;
  const sx = x + 34 * scale * Math.sin(lean * DEG);
  const sy = hipY - 34 * scale * Math.cos(lean * DEG);
  const hx = sx + 14 * scale * Math.sin(lean * DEG);
  const hy = sy - 15 * scale;

  const stride = Math.sin(walk) * 20 * scale * walkAmp;
  const liftL = Math.max(0, -Math.cos(walk)) * 9 * scale * walkAmp;
  const liftR = Math.max(0, Math.cos(walk)) * 9 * scale * walkAmp;
  const fL = [x - 8 * scale - stride, y - liftL];
  const fR = [x + 8 * scale + stride, y - liftR];
  const kL = [(x + fL[0]) / 2 + (5 + crouch * 10) * scale, (hipY + fL[1]) / 2 - 2 * scale];
  const kR = [(x + fR[0]) / 2 + (6 + crouch * 12) * scale, (hipY + fR[1]) / 2 - 2 * scale];

  const eL = [sx + 16 * scale * Math.sin(armLAng * DEG), sy + 16 * scale * Math.cos(armLAng * DEG)];
  const hL = [eL[0] + 16 * scale * Math.sin((armLAng + elbowL) * DEG), eL[1] + 16 * scale * Math.cos((armLAng + elbowL) * DEG)];
  const eR = [sx + 16 * scale * Math.sin(armRAng * DEG), sy + 16 * scale * Math.cos(armRAng * DEG)];
  const hR = [eR[0] + 16 * scale * Math.sin((armRAng + elbowR) * DEG), eR[1] + 16 * scale * Math.cos((armRAng + elbowR) * DEG)];

  const paths = [
    `M${x.toFixed(1)} ${hipY.toFixed(1)} L${kL[0].toFixed(1)} ${kL[1].toFixed(1)} L${fL[0].toFixed(1)} ${fL[1].toFixed(1)}`,
    `M${x.toFixed(1)} ${hipY.toFixed(1)} L${kR[0].toFixed(1)} ${kR[1].toFixed(1)} L${fR[0].toFixed(1)} ${fR[1].toFixed(1)}`,
    `M${x.toFixed(1)} ${hipY.toFixed(1)} L${sx.toFixed(1)} ${sy.toFixed(1)}`,
    `M${sx.toFixed(1)} ${sy.toFixed(1)} L${eL[0].toFixed(1)} ${eL[1].toFixed(1)} L${hL[0].toFixed(1)} ${hL[1].toFixed(1)}`,
    `M${sx.toFixed(1)} ${sy.toFixed(1)} L${eR[0].toFixed(1)} ${eR[1].toFixed(1)} L${hR[0].toFixed(1)} ${hR[1].toFixed(1)}`,
  ].join(" ");

  const blink = (t * 0.7 + x * 0.03) % 3.4 > 3.25;
  const eyeRy = blink ? 0.4 : (shock >= 2 ? 2.8 : 2.1) * scale;

  const hatSvg = hat === "sailor"
    ? `<path d="M${(hx - 11 * scale).toFixed(1)} ${(hy - 10 * scale).toFixed(1)} Q${hx.toFixed(1)} ${(hy - 21 * scale).toFixed(1)} ${(hx + 11 * scale).toFixed(1)} ${(hy - 10 * scale).toFixed(1)} Z" fill="#ffffff" stroke="#090b10" stroke-width="2"/>`
    : hat === "officer"
      ? `<path d="M${(hx - 13 * scale).toFixed(1)} ${(hy - 9 * scale).toFixed(1)} L${(hx + 14 * scale).toFixed(1)} ${(hy - 9 * scale).toFixed(1)} L${(hx + 8 * scale).toFixed(1)} ${(hy - 18 * scale).toFixed(1)} L${(hx - 10 * scale).toFixed(1)} ${(hy - 18 * scale).toFixed(1)} Z" fill="#3a4435" stroke="#090b10" stroke-width="2"/>`
      : "";
  const comic = shock === 1
    ? `<text class="sm-comic" x="${(hx + 16 * scale).toFixed(1)}" y="${(hy - 16 * scale + Math.sin(t * 12) * 2).toFixed(1)}">?</text>`
    : shock === 2
      ? `<text class="sm-comic danger" x="${(hx + 16 * scale).toFixed(1)}" y="${(hy - 16 * scale + Math.sin(t * 18) * 2.5).toFixed(1)}">!!</text>`
      : "";

  let propSvg = "";
  if (prop === "mug") {
    propSvg = `<rect x="${(hR[0] - 4 * scale).toFixed(1)}" y="${(hR[1] - 6 * scale).toFixed(1)}" width="${(8 * scale).toFixed(1)}" height="${(10 * scale).toFixed(1)}" rx="1" fill="#e6e2d8" stroke="#090b10" stroke-width="1.5"/>`;
  } else if (prop === "phone") {
    propSvg = `<path d="M${(hR[0] - 3 * scale).toFixed(1)} ${(hR[1] - 8 * scale).toFixed(1)} Q${(hR[0] + 6 * scale).toFixed(1)} ${(hR[1]).toFixed(1)} ${(hR[0] - 2 * scale).toFixed(1)} ${(hR[1] + 8 * scale).toFixed(1)}" fill="none" stroke="#181b22" stroke-width="${(4 * scale).toFixed(1)}" stroke-linecap="round"/>`;
  } else if (prop === "binoc") {
    propSvg = `<rect x="${(hx + 8 * scale).toFixed(1)}" y="${(hy - 4 * scale).toFixed(1)}" width="${(10 * scale).toFixed(1)}" height="${(6 * scale).toFixed(1)}" fill="#252930" stroke="#090b10" stroke-width="1.5"/>`;
  }

  return `
    <path class="sm-halo" d="${paths}"/>
    <path class="sm-limb" d="${paths}"/>
    ${propSvg}
    <circle class="sm-head" cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="${(13 * scale).toFixed(1)}"/>
    ${hatSvg}
    <ellipse class="sm-eye" cx="${(hx + lookX - 3 * scale).toFixed(1)}" cy="${(hy + lookY - 1 * scale).toFixed(1)}" rx="${(2 * scale).toFixed(1)}" ry="${eyeRy.toFixed(1)}"/>
    <ellipse class="sm-eye" cx="${(hx + lookX + 3.5 * scale).toFixed(1)}" cy="${(hy + lookY - 1 * scale).toFixed(1)}" rx="${(2 * scale).toFixed(1)}" ry="${eyeRy.toFixed(1)}"/>
    ${comic}
  `;
}

function plane({ x, y, scale = 1, rot = 0, color = "#5e6858", redDot = true, t = 0 }) {
  const propH = 6 + 6 * Math.abs(Math.sin(t * 45));
  return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${scale})">
    <polygon points="-28,0 24,-5 32,0 24,5" fill="${color}" stroke="#090b10" stroke-width="2"/>
    <polygon points="-6,-22 10,-22 4,0 -6,0" fill="${color}" stroke="#090b10" stroke-width="2"/>
    <polygon points="-24,-10 -16,-10 -20,0 -26,0" fill="${color}" stroke="#090b10" stroke-width="1.8"/>
    ${redDot ? `<circle cx="-2" cy="0" r="3.5" fill="#d92626"/>` : ""}
    <line x1="33" y1="${-propH.toFixed(1)}" x2="33" y2="${propH.toFixed(1)}" stroke="#e6eefc" stroke-width="2.2" opacity="0.75"/>
  </g>`;
}

function explosion(cx, cy, r, t) {
  const pulse = 1 + 0.14 * Math.sin(t * 24);
  const rr = r * pulse;
  const smokeY = cy - rr * 0.65 - Math.abs(Math.sin(t * 4)) * 8;
  return `
    <circle class="ph-smoke" cx="${cx}" cy="${smokeY.toFixed(1)}" r="${(rr * 1.2).toFixed(1)}"/>
    <circle class="ph-fire" cx="${cx}" cy="${cy}" r="${rr.toFixed(1)}"/>
    <circle class="ph-fire-core" cx="${cx}" cy="${cy}" r="${(rr * 0.55).toFixed(1)}"/>
  `;
}

function wavingFlag(x, y, w, h, t) {
  const wave = Math.sin(t * 4.5) * 4;
  const stripes = w > 60
    ? Array.from({ length: 4 }, (_, i) => {
        const sy = y + (i * 2 + 1) * (h / 7.5);
        const sh = h / 8.5;
        return `<path d="M${x} ${sy.toFixed(1)} Q${x + w * 0.5} ${(sy + wave).toFixed(1)} ${x + w} ${(sy - wave * 0.5).toFixed(1)} L${x + w} ${(sy + sh - wave * 0.5).toFixed(1)} Q${x + w * 0.5} ${(sy + sh + wave).toFixed(1)} ${x} ${(sy + sh).toFixed(1)} Z" fill="#f0f2f7"/>`;
      }).join("")
    : "";
  return `<g>
    <line x1="${x}" y1="${y}" x2="${x}" y2="${y + h + 28}" stroke="#c2c7d1" stroke-width="3"/>
    <path d="M${x} ${y} Q${x + w * 0.5} ${y + wave} ${x + w} ${y - wave * 0.5} L${x + w} ${y + h - wave * 0.5} Q${x + w * 0.5} ${y + h + wave} ${x} ${y + h} Z" fill="#b3242b" stroke="#090b10" stroke-width="1.5"/>
    ${stripes}
    <rect x="${x}" y="${y}" width="${w * 0.42}" height="${h * 0.55}" fill="#1d356b"/>
  </g>`;
}

function renderScene(idx, t, p) {
  sceneEls.forEach((el, i) => { if (el) el.style.display = i === idx ? "inline" : "none"; });
  const out = [];

  if (idx === 0) {
    // Waves + seagulls + waving flag + sailors sipping coffee
    for (let i = 0; i < 6; i++) {
      const wx = 30 + i * 90 + Math.sin(t * 1.6 + i) * 18;
      out.push(`<line x1="${wx.toFixed(1)}" y1="${610 + (i % 3) * 26}" x2="${(wx + 48).toFixed(1)}" y2="${610 + (i % 3) * 26}" stroke="#4e85b8" stroke-width="3" stroke-linecap="round" opacity="0.55"/>`);
    }
    for (let g = 0; g < 3; g++) {
      const gx = 90 + g * 120 + Math.sin(t * 1.4 + g) * 22;
      const gy = 300 + g * 28 + Math.cos(t * 3 + g) * 5;
      out.push(`<path d="M${gx - 8} ${gy} Q${gx - 4} ${gy - 5} ${gx} ${gy} Q${gx + 4} ${gy - 5} ${gx + 8} ${gy}" fill="none" stroke="#222a38" stroke-width="2" stroke-linecap="round"/>`);
    }
    out.push(wavingFlag(234, 425, 32, 20, t));
    const sip = Math.max(0, Math.sin(t * 1.8)) * 55;
    out.push(stickman({ x: 185, y: 555, scale: 0.72, lean: -3, armRAng: 50 + sip * 0.6, elbowR: 60 + sip, lookX: 3, hat: "sailor", t, prop: "mug" }));
    out.push(stickman({ x: 315, y: 555, scale: 0.72, lean: 5, armLAng: -42, elbowL: -25, lookX: -3, hat: "sailor", t }));
  } else if (idx === 1) {
    // Radar sweep + blips + ringing phone lines + 2 operators
    const ang = (t * 150) % 360;
    const rad = ang * DEG;
    const rx = 270 + 124 * Math.sin(rad);
    const ry = 385 - 124 * Math.cos(rad);
    out.push(`<line x1="270" y1="385" x2="${rx.toFixed(1)}" y2="${ry.toFixed(1)}" stroke="#3dff81" stroke-width="3" opacity="0.85"/>`);
    for (let i = 0; i < 14; i++) {
      const bx = 285 + (i % 4) * 14 + Math.sin(i * 3) * 6;
      const by = 295 + Math.floor(i / 4) * 12;
      out.push(`<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="3.4" fill="#4dff8f" opacity="${(0.45 + 0.55 * Math.sin(t * 10 + i)).toFixed(2)}"/>`);
    }
    const ring = Math.sin(t * 28) * 3;
    out.push(`<path d="M${340 + ring} 585 Q350 578 ${360 - ring} 585" fill="none" stroke="#ffe259" stroke-width="2"/>`);
    out.push(stickman({ x: 165, y: 610, scale: 1.05, lean: 14, armRAng: 95, elbowR: 45, lookX: 4, shock: 1, t }));
    out.push(stickman({ x: 385, y: 610, scale: 1.05, lean: -8, armRAng: 135, elbowR: 95, lookX: -4, t, prop: "phone" }));
  } else if (idx === 2) {
    // Admiral Yamamoto on carrier bridge + parallax clouds + 9 banking planes
    out.push(stickman({ x: 348, y: 620, scale: 0.68, lean: 4, armRAng: 110, elbowR: 60, lookX: 3, hat: "officer", t, prop: "binoc" }));
    for (let c = 0; c < 4; c++) {
      const cx = ((t * 45 + c * 170) % 700) - 80;
      out.push(`<ellipse cx="${cx.toFixed(1)}" cy="${240 + c * 95}" rx="95" ry="26" fill="#d9e2f2" opacity="0.18"/>`);
    }
    for (let i = 0; i < 9; i++) {
      const px = ((t * 150 + i * 72) % 640) - 50;
      const py = 185 + (i % 4) * 82 + Math.sin(t * 2.5 + i) * 12;
      const bank = Math.cos(t * 2.5 + i) * 5;
      out.push(plane({ x: px, y: py, scale: 0.85 + (i % 3) * 0.2, rot: 4 + bank, t }));
    }
  } else if (idx === 3) {
    // Searchlight sweep + rotating siren + 2 panicked sailors & flying mug
    const flash = Math.sin(t * 20) > 0 ? 1 : 0.2;
    const beamX = 240 + Math.sin(t * 3.5) * 130;
    out.push(`<polygon points="395,245 ${beamX},80 ${beamX + 70},80" fill="url(#lampCone)" opacity="0.35"/>`);
    out.push(`<circle cx="395" cy="240" r="18" fill="#ff3b28" opacity="${flash}"/>`);
    out.push(`<circle cx="395" cy="240" r="46" fill="#ff3b28" opacity="${(flash * 0.35).toFixed(2)}"/>`);
    out.push(wavingFlag(120, 445, 28, 18, t));
    out.push(plane({ x: ((t * 290) % 680) - 60, y: 170, scale: 1.25, rot: 12, t }));
    out.push(plane({ x: ((t * 240 + 200) % 680) - 60, y: 245, scale: 1.0, rot: 8, t }));
    const jumpY = Math.abs(Math.sin(p * Math.PI * 2)) * 18;
    out.push(stickman({ x: 185, y: 520 - jumpY, scale: 0.95, lean: -18, crouch: 0.3, armLAng: -135, elbowL: -35, armRAng: 135, elbowR: 35, lookX: 5, shock: 2, hat: "sailor", t }));
    out.push(stickman({ x: 245 + p * 85, y: 520, scale: 0.85, lean: 22, walk: t * 14, walkAmp: 1, hat: "sailor", t }));
    out.push(`<rect x="${(225 + p * 45).toFixed(1)}" y="${(435 + p * 80 - Math.sin(p * Math.PI) * 55).toFixed(1)}" width="8" height="10" fill="#e6e2d8" stroke="#090b10" stroke-width="1.5" transform="rotate(${(p * 240).toFixed(0)},229,440)"/>`);
  } else if (idx === 4) {
    // Torpedo splash + wake + tilting USS Oklahoma
    const tilt = clamp(p * 30, 0, 30);
    out.push(`<g transform="translate(270,545) rotate(${tilt.toFixed(1)})">
      <polygon points="-165,0 165,0 140,42 -140,42" fill="#46505e" stroke="#090b10" stroke-width="3"/>
      <rect x="-45" y="-50" width="75" height="50" fill="#545f70" stroke="#090b10" stroke-width="2.5"/>
    </g>`);
    const torpX = 40 + ((t * 210) % 260);
    out.push(`<line x1="${(torpX - 45).toFixed(1)}" y1="535" x2="${(torpX + 22).toFixed(1)}" y2="535" stroke="#d9e8ff" stroke-width="4" stroke-dasharray="8 6" opacity="0.85"/>`);
    out.push(explosion(300, 530, 34, t));
    out.push(plane({ x: 110 + ((t * 195) % 410), y: 270 + Math.sin(t * 3) * 18, scale: 1.15, rot: 10, t }));
  } else if (idx === 5) {
    // USS Arizona massive explosion + AA fire + flying debris & shockwaves
    const bombY = 120 + ((t * 350) % 380);
    if (bombY < 470) out.push(`<ellipse cx="265" cy="${bombY.toFixed(1)}" rx="5" ry="13" fill="#181b22" stroke="#090b10" stroke-width="1.5"/>`);
    const ringR = 30 + ((t * 160) % 140);
    out.push(`<circle cx="265" cy="480" r="${ringR.toFixed(1)}" fill="none" stroke="#ffe259" stroke-width="3" opacity="${clamp(1 - ringR / 170, 0, 0.8).toFixed(2)}"/>`);
    for (let d = 0; d < 6; d++) {
      const dx = 265 + Math.cos(d * 1.1) * ((t * 110 + d * 20) % 120);
      const dy = 460 - Math.abs(Math.sin(d * 1.7 + t * 4)) * 95;
      out.push(`<rect x="${dx.toFixed(1)}" y="${dy.toFixed(1)}" width="6" height="4" fill="#2c313b" transform="rotate(${(t * 200 + d * 60).toFixed(0)},${dx.toFixed(1)},${dy.toFixed(1)})"/>`);
    }
    out.push(explosion(265, 480, 82, t));
    out.push(explosion(215, 435, 48, t + 1));
  } else if (idx === 6) {
    // Airfield chaos: 3 parked P-40s + burning fuel truck + sprinting pilots
    out.push(plane({ x: 420, y: 515, scale: 1.05, rot: 0, color: "#4a5e45", redDot: false, t }));
    out.push(plane({ x: 350, y: 530, scale: 0.95, rot: 0, color: "#4a5e45", redDot: false, t }));
    out.push(explosion(318, 472, 24, t));
    out.push(explosion(130, 485, 36, t + 0.5));
    const runX = 85 + ((t * 165) % 270);
    out.push(`<circle cx="${(runX - 18).toFixed(1)}" cy="542" r="${(4 + (t * 20) % 6).toFixed(1)}" fill="#9ea3ad" opacity="0.45"/>`);
    out.push(stickman({ x: runX, y: 545, scale: 0.9, lean: 24, walk: t * 15, walkAmp: 1, armLAng: -65, elbowL: -45, armRAng: 70, elbowR: 45, shock: 2, t }));
    out.push(stickman({ x: runX - 65, y: 555, scale: 0.85, lean: 22, walk: t * 15 + 2.2, walkAmp: 1, armLAng: -60, elbowL: -40, armRAng: 65, elbowR: 40, t }));
  } else if (idx === 7) {
    // Dogfight + AA tracers shooting up from battleship below
    const zx = 130 + Math.sin(t * 2.4) * 145 + 135;
    const zy = 270 + Math.cos(t * 3.2) * 65;
    out.push(plane({ x: zx, y: zy, scale: 1.1, rot: -14 + Math.sin(t * 4) * 8, t }));
    out.push(plane({ x: zx - 135, y: zy + 72, scale: 1.15, rot: -16 + Math.sin(t * 4) * 6, color: "#4a5e45", redDot: false, t }));
    for (let i = 0; i < 4; i++) {
      const bx = zx - 90 + i * 25 + ((t * 480) % 90);
      out.push(`<line x1="${bx.toFixed(1)}" y1="${(zy + 45 - i * 10).toFixed(1)}" x2="${(bx + 20).toFixed(1)}" y2="${(zy + 40 - i * 10).toFixed(1)}" stroke="#ffe259" stroke-width="3.2"/>`);
      const ay = 690 - ((t * 420 + i * 110) % 360);
      out.push(`<line x1="${(245 + i * 12).toFixed(1)}" y1="${ay.toFixed(1)}" x2="${(252 + i * 12).toFixed(1)}" y2="${(ay - 18).toFixed(1)}" stroke="#ff9a3c" stroke-width="2.6"/>`);
    }
    out.push(`<circle cx="380" cy="190" r="${(14 + Math.sin(t * 9) * 5).toFixed(1)}" fill="#2b2f38" opacity="0.65"/>`);
  } else if (idx === 8) {
    // Burning warehouses + oil fires on water + rescue boat tossing lifebuoy
    out.push(explosion(75, 425, 28, t));
    out.push(explosion(455, 445, 24, t + 1.2));
    out.push(explosion(150, 505, 42, t));
    out.push(explosion(380, 515, 34, t + 2));
    const bx = 175 + Math.sin(t * 1.6) * 28;
    const by = Math.sin(t * 3.5) * 3;
    out.push(`<polygon points="${bx},${565 + by} ${bx + 110},${565 + by} ${bx + 95},${585 + by} ${bx + 15},${585 + by}" fill="#6e4b2c" stroke="#090b10" stroke-width="2.5"/>`);
    out.push(stickman({ x: bx + 45, y: 565 + by, scale: 0.75, lean: 12, armRAng: 65 + Math.sin(t * 6) * 20, hat: "sailor", t }));
    // Tossed orange-white lifebuoy ring
    const rx = bx + 85 + (p * 55);
    const ry = 540 - Math.sin(p * Math.PI) * 35 + p * 40;
    out.push(`<circle cx="${rx.toFixed(1)}" cy="${ry.toFixed(1)}" r="8" fill="none" stroke="#ff5c33" stroke-width="4"/>`);
    out.push(stickman({ x: 355, y: 590, scale: 0.65, lean: -5, armLAng: -140 + Math.sin(t * 10) * 25, armRAng: 140 - Math.sin(t * 10) * 25, t }));
  } else if (idx === 9) {
    // Large waving US flag + Roosevelt standing BEHIND podium gesturing + Congress silhouettes & blitz
    out.push(wavingFlag(175, 195, 230, 145, t));
    const gest = Math.sin(t * 5.5) * 20;
    out.push(stickman({ x: 270, y: 615, scale: 1.18, lean: 3, armLAng: -45 - gest, elbowL: -35, armRAng: 55 + gest, elbowR: 35, lookX: 0, t }));
    out.push(`<rect x="175" y="555" width="190" height="145" fill="#4f331d" stroke="#090b10" stroke-width="3.5"/>`);
    out.push(`<circle cx="270" cy="605" r="22" fill="#d4b35f" stroke="#090b10" stroke-width="2"/>`);
    out.push(`<line x1="270" y1="555" x2="270" y2="518" stroke="#8f959e" stroke-width="3"/>`);
    out.push(`<circle cx="270" cy="515" r="5" fill="#2b2f38" stroke="#090b10" stroke-width="2"/>`);
    for (let c = 0; c < 5; c++) {
      out.push(`<circle cx="${70 + c * 98}" cy="765" r="18" fill="#0d1018"/>`);
      out.push(`<ellipse cx="${70 + c * 98}" cy="805" rx="28" ry="26" fill="#0d1018"/>`);
    }
    if (Math.sin(t * 9) > 0.85) {
      out.push(`<circle cx="168" cy="740" r="16" fill="#ffffff" opacity="0.75"/>`);
    }
  }

  animLayer.innerHTML = out.join("");
}

var FIGURE = {
  frame(t, K) {
    const sceneIdx = TIMELINE.scenes?.length ? Math.round(K.pick(TIMELINE.scenes, t).v) : 0;
    const startT = TIMELINE.scenes?.find((s) => Math.round(s.v) === sceneIdx)?.t || 0;
    const p = clamp((t - startT) / 10, 0, 1);
    renderScene(sceneIdx, t, p);
    return { value: "", info: { scene: sceneIdx } };
  },
  anchor() { return { at: [0, 0, 0], side: 1 }; },
  series: [],
};

if (!document.querySelector("[data-film]")) renderScene(0, 0, 0);
