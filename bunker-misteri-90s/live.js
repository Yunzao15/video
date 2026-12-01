const svg = document.querySelector(".bk-svg");
const stage = svg.closest(".iso-stage");
const dyn = (name) => svg.querySelector(`[data-dyn="${name}"]`);
const D = {
  rug: dyn("rug"),
  trapdoor: dyn("trapdoor"),
  safedoor: dyn("safedoor"),
  radioface: dyn("radioface"),
  reels: dyn("reels"),
  steam: dyn("steam"),
  bulb: dyn("bulb"),
  cableflow: dyn("cableflow"),
};
const P = DATA.P;

let focused = "";
function focus(names) {
  if (names === focused) return;
  for (const e of svg.querySelectorAll("[data-on]")) e.removeAttribute("data-on");
  for (const name of names ? names.split(" ") : []) {
    for (const e of svg.querySelectorAll(`[data-part="${name}"]`)) e.setAttribute("data-on", "");
  }
  focused = names;
}

function render(f) {
  const t = f.clock ?? 0;
  D.safedoor.innerHTML = safeDoorSvg(P, f.safeOpen ?? 0.35);
  D.cableflow.innerHTML = cableFlowSvg(P, t, f.powerLive ?? 1);
  D.radioface.innerHTML = radioFaceSvg(P, radioNeedlePos(t), f.radioGlow ?? 1, t);
  D.reels.innerHTML = cassetteReelsSvg(P, (f.tapeSpin ?? t) * 2.8);
  D.steam.innerHTML = steamSvg(P, t, f.steam ?? 1);
  D.bulb.innerHTML = bulbSvg(P, flickerWave(t, f.bulb ?? 1));
  D.trapdoor.innerHTML = trapdoorSvg(P, f.trapOpen ?? 0, f.padlockOpen ?? 1);
  D.rug.innerHTML = rugSvg(P, f.rugLift ?? 0, f.stepPulse ?? 0);
  focus(f.focus || "");
}

// Typewriter helper for dossier tags during film playback
const tagAppearAt = new Map();
function updateTypographyEffects(t, bulbLvl, tension) {
  const plate = document.querySelector(".film.iso-plate");
  if (!plate) return;

  // Title flicker effect: eerie flicker in intro & high-tension scenes
  const flick = t < 2.2
    ? 0.72 + 0.28 * Math.sin(t * 29) * Math.cos(t * 13)
    : tension > 85
      ? (Math.sin(t * 37) > 0.65 ? 0.65 : 1)
      : 1;
  plate.style.setProperty("--title-flicker", clamp(flick, 0.45, 1).toFixed(3));
  plate.style.setProperty("--title-glow", (bulbLvl * 0.85).toFixed(3));

  // Typewriter text reveal on visible [data-tag] elements
  if (typeof TIMELINE !== "undefined" && TIMELINE.tags) {
    for (const e of plate.querySelectorAll("[data-tag]")) {
      if (!e.dataset.fullText) e.dataset.fullText = e.textContent;
      const name = e.dataset.tag;
      const isVisible = e.style.opacity === "1";
      if (!isVisible) continue;
      // Find latest activation time <= t for this tag
      let startT = 0;
      for (const tk of TIMELINE.tags) {
        if (tk.t <= t && tk.names.split(" ").includes(name)) startT = tk.t;
      }
      const full = e.dataset.fullText;
      const chars = Math.min(full.length, Math.max(1, Math.floor((t - startT) * 28) + 2));
      const cursor = chars < full.length ? "_" : "";
      const next = full.slice(0, chars) + cursor;
      if (e.textContent !== next) e.textContent = next;
    }
  }
}

// Interactive card mode (standalone bunker.html)
function startCard() {
  const readout = document.querySelector("[data-readout]");
  let t = 0;
  let last = 0;
  let visible = false;
  let frame = 0;
  function tick(now) {
    const dt = last ? Math.min((now - last) / 1000, 1 / 24) : 1 / 60;
    last = now;
    t += dt;
    const cycle = t % 14;
    const rugLift = smooth(0.5, 2.5, cycle) * (1 - smooth(12.2, 13.5, cycle));
    const trapOpen = smooth(2.6, 4.2, cycle) * (1 - smooth(11.6, 12.1, cycle));
    const bulb = cycle > 12 ? 0.05 : 1;
    render({ rugLift, trapOpen, padlockOpen: 1, safeOpen: 0.38, powerLive: 1, radioGlow: 1, bulb, steam: 1, clock: t, focus: "radio" });
    if (readout) readout.textContent = trapOpen > 0.5 ? "Bunker 1984 · listrik aktif" : "Ruang tamu · lantai kopong";
    frame = visible ? requestAnimationFrame(tick) : 0;
  }
  new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1].isIntersecting;
    if (visible && !frame) { last = 0; frame = requestAnimationFrame(tick); }
  }, { rootMargin: "120px 0px" }).observe(stage);
}

if (stage.closest(".film")) {
  // Film mode: controlled deterministically by film-kit.js seek(t)
} else {
  render({ rugLift: 0.95, trapOpen: 0.9, padlockOpen: 1, safeOpen: 0.35, powerLive: 1, radioGlow: 1, bulb: 1, steam: 1, clock: 0 });
  startCard();
}

const ANCHORS = {
  trapdoor: { at: [75, 75, 162], side: 1 },
  bulb: { at: [176, 150, 124], side: 1 },
  scratches: { at: [18, 122, 92], side: -1 },
  blueprint: { at: [18, 172, 106], side: -1 },
  fusebox: { at: [208, 24, 88], side: -1 },
  radio: { at: [164, 134, 100], side: -1 },
  cassette: { at: [162, 176, 82], side: -1 },
  safe: { at: [238, 42, 60], side: -1 },
  coffee: { at: [193, 152, 92], side: -1 },
  note: { at: [195, 176, 76], side: -1 },
};

var FIGURE = {
  frame(t, K) {
    const val = (name, fb = 0) => (TIMELINE[name]?.length ? K.interp(TIMELINE[name], t, "v") : fb);
    const rugLift = val("rugLift", 0);
    const trapOpen = val("trapOpen", 0);
    const padlockOpen = val("padlockOpen", 1);
    const safeOpen = val("safeOpen", 0.35);
    const bulb = val("bulb", 0);
    const powerLive = val("powerLive", 1);
    const radioGlow = val("radioGlow", 1);
    const steam = val("steam", 1);
    const stepPulse = val("stepPulse", 0);
    const tension = val("tension", 15);
    const focusName = TIMELINE.focus?.length ? K.pick(TIMELINE.focus, t).names : "";

    render({
      rugLift,
      trapOpen,
      padlockOpen,
      safeOpen,
      bulb,
      powerLive,
      radioGlow,
      steam,
      stepPulse,
      tapeSpin: t,
      clock: t,
      focus: focusName,
    });

    updateTypographyEffects(t, bulb, tension);

    const mins = Math.floor(t / 60);
    const secs = (t % 60).toFixed(1).padStart(4, "0");
    return {
      value: `${Math.round(tension)}%`,
      hot: tension >= 75 ? 1 : tension >= 50 ? 0.5 : 0,
      clock: `0${mins}:${secs}`,
      spark: {
        s: t,
        v: tension,
        idle: false,
        mode: tension >= 78 ? "hot" : tension >= 50 ? "warn" : "ok",
      },
      info: {
        rugLift: +rugLift.toFixed(2),
        trapOpen: +trapOpen.toFixed(2),
        bulb: +bulb.toFixed(2),
        tension: Math.round(tension),
      },
    };
  },
  anchor(name) {
    return ANCHORS[name] || { at: [150, 140, 80], side: 1 };
  },
  series: [],
};
