// Pearl Harbor 1941 — toon-shorts-pack 3D test short (9:16 720x1280 30fps, ~28s).
// 4 stylised 3D toon scenes + 2D stick-figure puppets + exact WordBoundary karaoke captions.
import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame, interpolate, Easing, Audio, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { Box, Cyl, Ball, CanvasPlane, Surface, INK } from "../style/toon";
import { Look } from "../style/puppet";
import { Person, Lights, Desk, seg, lerp, clamp, V3 } from "../style/kit";
import { Floor, WallDoor, Glow, Dust, Chair, Lamp } from "../style/props";
import { Cam, Key, SpotCone } from "../style/extra";
import voData from "../../public/pearl-harbor-words.json";

const FPS = 30, LEAD = 6, TAIL = 8;
type Ctx = { t: number; f: number };
type Trans = "ghost" | "zoom" | "flash";
type WordItem = { word: string; start: number; end: number };

const WORDS: WordItem[] = (voData as { duration: number; words: WordItem[] }).words;
export const PEARL_HARBOR_FRAMES = Math.ceil(((voData as { duration: number }).duration || 28) * FPS);

const sailorA: Look = { skin: "#fbe3c8", body: "#2c4c7c", outfit: "shirt", hair: "short", hairColor: "#1b1b2a", hat: "#f5f7fc", shoe: "#1b1b2a" };
const sailorB: Look = { skin: "#f0cba4", body: "#e8eef7", outfit: "shirt", hair: "swept", hairColor: "#3a2618", hat: "#f5f7fc", shoe: "#1b1b2a" };
const operatorA: Look = { skin: "#fbe3c8", body: "#4f6246", outfit: "shirt", hair: "short", hairColor: "#1b1b2a", glasses: true, shoe: "#1b1b2a" };
const operatorB: Look = { skin: "#d9a679", body: "#3f5038", outfit: "shirt", hair: "bob", hairColor: "#1a1412", shoe: "#1b1b2a" };
const roosevelt: Look = { skin: "#f5d7bc", body: "#1f2438", outfit: "suit", tie: "#c92a2a", shirt: "#ffffff", hair: "grey", glasses: true, shoe: "#0b0d1a" };

/* ---------- Scene Wrapper ---------- */
const Scene: React.FC<{ start: number; end: number; first?: boolean; trans?: Trans; bg: string; children: (c: Ctx) => React.ReactNode }> = ({ start, end, first, trans = "ghost", bg, children }) => {
  const from = Math.round(start * FPS) - (first ? 0 : LEAD);
  const dur = Math.max(1, Math.round(end * FPS) - from + TAIL);
  return (
    <Sequence from={from} durationInFrames={dur} layout="none">
      <Inner from={from} first={first} trans={trans} bg={bg} children={children} />
    </Sequence>
  );
};
const Inner: React.FC<{ from: number; first?: boolean; trans: Trans; bg: string; children: (c: Ctx) => React.ReactNode }> = ({ from, first, trans, bg, children }) => {
  const f = useCurrentFrame(), t = (f + from) / FPS;
  const k = first ? 1 : clamp(f / (LEAD + 2));
  const ke = Easing.out(Easing.cubic)(k);
  const sc = !first && trans === "zoom" ? lerp(1.22, 1, ke) : 1;
  return (
    <AbsoluteFill style={{ opacity: first || trans === "flash" ? 1 : k, transform: `scale(${sc})`, background: bg, filter: "saturate(1.28) contrast(1.06) brightness(1.02)" }}>
      <ThreeCanvas width={720} height={1280} camera={{ fov: 58, position: [0, 3, 10], near: 0.1, far: 200 }} gl={{ antialias: true }}>
        <color attach="background" args={[bg]} />
        {children({ t, f })}
      </ThreeCanvas>
      {!first && trans === "flash" ? <AbsoluteFill style={{ background: "#ffe9c4", opacity: 1 - clamp(f / 8) }} /> : null}
    </AbsoluteFill>
  );
};

/* ---------- Clean Word-Synced Karaoke Captions (NO background box) ---------- */
const CHUNKS: WordItem[][] = (() => {
  const out: WordItem[][] = [];
  let cur: WordItem[] = [];
  WORDS.forEach((w, i) => {
    cur.push(w);
    const endsPunct = /[.,!?;:]$/.test(w.word);
    if (cur.length >= 4 || endsPunct || i === WORDS.length - 1) {
      out.push(cur);
      cur = [];
    }
  });
  return out;
})();

const KaraokeCaptions: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS;
  const chunk = CHUNKS.find((c, i) => {
    const start = c[0].start - 0.05;
    const nextStart = CHUNKS[i + 1]?.[0].start ?? 999;
    return t >= start && t < Math.min(c[c.length - 1].end + 0.65, nextStart - 0.02);
  });
  if (!chunk) return null;
  const pop = interpolate(t - chunk[0].start, [0, 0.12], [0.9, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.back(2.0)),
  });
  return (
    <div style={{
      position: "absolute",
      left: 36,
      right: 36,
      top: 900,
      textAlign: "center",
      fontFamily: "Inter, Arial, sans-serif",
      fontWeight: 900,
      fontSize: 52,
      lineHeight: 1.25,
      transform: `scale(${pop})`,
      textShadow: "0 5px 14px rgba(0,0,0,0.92)",
    }}>
      {chunk.map((w, i) => {
        const active = t >= w.start - 0.02 && t < w.end + 0.06;
        const past = t >= w.end + 0.06;
        return (
          <span key={i} style={{
            display: "inline-block",
            margin: "0 7px",
            color: active ? "#ffe259" : past ? "#ffffff" : "rgba(220,226,240,0.72)",
            WebkitTextStroke: "7px #090b12",
            paintOrder: "stroke fill",
            transform: active ? "scale(1.09)" : "scale(1)",
          }}>
            {w.word}
          </span>
        );
      })}
    </div>
  );
};

/* ---------- Reusable 3D Toon Battleship & Plane ---------- */
const Battleship: React.FC<{ p: V3; rot?: V3; scale?: number }> = ({ p, rot = [0, 0, 0], scale = 1 }) => (
  <group position={p} rotation={rot} scale={scale}>
    <Box p={[0, 0.55, 0]} s={[7.8, 1.1, 2.2]} color="#4a5568" />
    <Box p={[0, 1.2, 0]} s={[7.2, 0.25, 2.0]} color="#6b7280" line={3} />
    <Box p={[-0.3, 2.0, 0]} s={[2.0, 1.4, 1.5]} color="#525f73" />
    <Box p={[-0.2, 3.05, 0]} s={[0.7, 1.1, 0.7]} color="#3a4557" />
    <Cyl p={[0.9, 2.55, 0]} rt={0.34} rb={0.38} h={1.3} color="#374151" />
    {/* Turrets */}
    <Box p={[-2.4, 1.55, 0]} s={[1.1, 0.5, 1.0]} color="#64748b" />
    <Cyl p={[-3.3, 1.55, 0]} rt={0.07} h={1.1} rot={[0, 0, Math.PI / 2]} color="#1e293b" line={2} />
    <Box p={[2.2, 1.55, 0]} s={[1.1, 0.5, 1.0]} color="#64748b" />
    <Cyl p={[3.1, 1.55, 0]} rt={0.07} h={1.1} rot={[0, 0, Math.PI / 2]} color="#1e293b" line={2} />
  </group>
);

const BomberPlane: React.FC<{ p: V3; rot?: V3; scale?: number; t: number; color?: string }> = ({ p, rot = [0, 0, 0], scale = 1, t, color = "#5b6652" }) => (
  <group position={p} rotation={rot} scale={scale}>
    <Box p={[0, 0, 0]} s={[2.4, 0.36, 0.42]} color={color} line={3} />
    <Box p={[0.2, 0, 0]} s={[0.7, 0.08, 2.8]} color={color} line={3} />
    <Box p={[-0.95, 0.25, 0]} s={[0.45, 0.48, 0.08]} color={color} line={2} />
    <Ball p={[0.2, 0.06, 0.95]} r={0.16} color="#d92626" ink={0.02} />
    <Ball p={[0.2, 0.06, -0.95]} r={0.16} color="#d92626" ink={0.02} />
    <Box p={[1.25, 0, 0]} s={[0.06, 0.12, 0.9]} rot={[t * 36, 0, 0]} color="#e2e8f0" line={1} />
  </group>
);

/* ---------- Scene Timing Derived from VO ---------- */
const findWord = (needle: string, fallback: number) =>
  WORDS.find((w) => w.word.toLowerCase().includes(needle.toLowerCase()))?.start ?? fallback;

const T_S2 = Math.max(4, findWord("radar", 7.2) - 0.6);
const T_S3 = Math.max(T_S2 + 4, findWord("tiba", 14.0) - 0.2);
const T_BLAST = Math.max(T_S3 + 1.5, findWord("ledakan", 18.2));
const T_S4 = Math.max(T_BLAST + 2.2, findWord("keesokan", 21.8) - 0.2);
const T_END = Math.max(T_S4 + 3, (voData as { duration: number }).duration || 28);

/* =================== S1: Calm Hawaii Sunrise Harbor =================== */
const S1 = ({ t, f }: Ctx) => {
  const keys: Key[] = [
    { t: 0, pos: [6.2, 4.4, 9.2], look: [0, 1.8, -0.5], fov: 56 },
    { t: T_S2, pos: [2.8, 3.6, 7.6], look: [-0.4, 2.0, -0.5], fov: 52 },
  ];
  const bob = Math.sin(t * 1.4) * 0.12;
  return (<>
    <Cam t={t} keys={keys} />
    <Lights warm="#ffdca8" />
    {/* Rising Sun & Oahu Silhouettes */}
    <Ball p={[5.5, 4.8, -14]} r={2.8} color="#ffe08a" ink={0} />
    <Glow p={[5.5, 4.8, -12.5]} r={7.0} color="rgba(255,190,100,0.8)" o={0.45} />
    <Cyl p={[-7.5, 1.8, -11]} rt={0.1} rb={6.5} h={5.4} color="#283548" line={2} />
    <Cyl p={[1.5, 1.2, -12]} rt={0.1} rb={7.5} h={4.4} color="#1f2a3a" line={2} />
    {/* Ocean Plane */}
    <Surface p={[0, 0, -2]} s={[40, 40]} rot={[-Math.PI / 2, 0, 0]} kind="tile" a="#174978" b="#123d66" unit={3.2} />
    {/* Background Ship + Foreground Hero Battleship */}
    <Battleship p={[-4.5, bob * 0.7 - 0.1, -5.5]} scale={0.68} />
    <Battleship p={[0, bob, 0]} scale={1.0} />
    {/* Two Sailors Relaxing on Deck */}
    <Person p={[-1.4, 1.32 + bob, 0.35]} h={2.25} look={sailorA} f={f} pose={{ mood: "smile", armR: [0.22, 0.48], lookX: 0.4 }} />
    <Person p={[1.35, 1.32 + bob, 0.35]} h={2.25} look={sailorB} f={f} pose={{ mood: "grin", arms: "shrug", lookX: -0.4 }} />
    <Dust t={t} area={[8, 6, 4]} color="rgba(255,220,160,0.65)" />
  </>);
};

/* =================== S2: Opana Radar Station =================== */
const S2 = ({ t, f }: Ctx) => {
  const keys: Key[] = [
    { t: T_S2, pos: [2.4, 3.3, 8.8], look: [0, 3.0, -3.5], fov: 56 },
    { t: T_S3, pos: [0.4, 3.2, 6.4], look: [0, 3.2, -4.0], fov: 50 },
  ];
  return (<>
    <Cam t={t} keys={keys} />
    <Lights warm="#a8ffc4" />
    <Floor kind="tile" a="#162126" b="#111a1e" unit={2.0} />
    <WallDoor z={-6.5} W={26} kind="plain" a="#131c21" b="#131c21" base="#0b1012" />
    {/* Giant Green Sweeping Radar Screen */}
    <CanvasPlane p={[0, 4.1, -6.2]} s={[5.6, 4.4]} px={[560, 440]} frame="#2e3b38" draw={(c, W, H) => {
      c.fillStyle = "#061b0e"; c.fillRect(0, 0, W, H);
      const cx = W / 2, cy = H / 2, r = H * 0.42;
      c.strokeStyle = "#1d7a40"; c.lineWidth = 3;
      [1, 0.66, 0.33].forEach((k) => { c.beginPath(); c.arc(cx, cy, r * k, 0, 7); c.stroke(); });
      c.beginPath(); c.moveTo(cx - r, cy); c.lineTo(cx + r, cy); c.moveTo(cx, cy - r); c.lineTo(cx, cy + r); c.stroke();
      const ang = (t * 2.6) % (Math.PI * 2);
      c.strokeStyle = "#4dff8f"; c.lineWidth = 6;
      c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.sin(ang) * r, cy - Math.cos(ang) * r); c.stroke();
      // Incoming wave of blips
      for (let i = 0; i < 12; i++) {
        const bx = cx + 45 + (i % 4) * 18 + Math.sin(i * 2.1) * 8;
        const by = cy - 95 + Math.floor(i / 4) * 18;
        c.fillStyle = Math.sin(t * 9 + i) > -0.2 ? "#6bffa1" : "#1d7a40";
        c.beginPath(); c.arc(bx, by, 6, 0, 7); c.fill();
      }
    }} />
    <Glow p={[0, 4.1, -5.6]} r={4.2} color="rgba(50,255,120,0.65)" o={0.28} />
    <Desk p={[0, 0, -3.2]} w={6.2} top="#2c3a3e" leg="#1d2629" />
    <Chair p={[-1.5, 0, -1.8]} rotY={0.25} color="#2f4a3c" />
    <Chair p={[1.6, 0, -1.8]} rotY={-0.3} color="#2f4a3c" />
    <Lamp p={[2.8, 0, -3.2]} h={2.3} color="#ffe899" />
    <Person p={[-1.6, 0, -1.3]} h={2.75} look={operatorA} f={f} pose={{ mood: "worry", nerv: 0.6, sweat: 0.7, arms: "point", lookX: 0.5 }} />
    <Person p={[1.5, 0, -1.2]} h={2.75} look={operatorB} f={f} pose={{ mood: "shock", nerv: 0.5, armR: [0.16, 0.72], lookX: -0.6 }} />
  </>);
};

/* =================== S3: Air Attack & USS Arizona Explosion =================== */
const S3 = ({ t, f }: Ctx) => {
  const keys: Key[] = [
    { t: T_S3, pos: [4.8, 4.2, 10.6], look: [0, 2.2, -0.5], fov: 58 },
    { t: T_BLAST, pos: [1.8, 3.4, 8.6], look: [-0.2, 2.3, -0.2], fov: 54 },
    { t: T_S4, pos: [3.2, 4.0, 11.4], look: [0, 2.6, 0], fov: 60 },
  ];
  const age = Math.max(0, t - T_BLAST);
  const blast = t >= T_BLAST ? seg(t, T_BLAST, T_BLAST + 0.55, Easing.out(Easing.cubic)) : 0;
  const fireR = 0.1 + blast * 2.8 + Math.sin(t * 16) * 0.15 * blast;
  const tilt = t >= T_BLAST ? clamp((age / 3.0) * 0.24, 0, 0.24) : 0;
  const px1 = -9 + ((t - T_S3) * 3.8);
  const px2 = -13 + ((t - T_S3) * 3.4);
  const jump = t >= T_BLAST ? Math.max(0, Math.sin(clamp((t - T_BLAST) / 0.45) * Math.PI) * 0.9) : 0;
  return (<>
    <Cam t={t} keys={keys} impacts={[[T_BLAST, 0.28]]} />
    <Lights warm="#ffb078" />
    <Surface p={[0, 0, -2]} s={[42, 42]} rot={[-Math.PI / 2, 0, 0]} kind="tile" a="#13263d" b="#0e1e30" unit={3.0} />
    <Battleship p={[-0.6, 0, -0.5]} rot={[0, 0, tilt]} scale={1.0} />
    {/* Banking Bomber Planes */}
    <BomberPlane p={[px1, 4.8 - Math.sin((t - T_S3) * 0.7) * 0.9, -2.0]} rot={[0.18, 0.2, -0.25]} scale={1.05} t={t} />
    <BomberPlane p={[px2, 5.5, 0.8]} rot={[0.1, 0.15, -0.18]} scale={0.95} t={t} />
    {/* Expanding 3D Fireball + Smoke Column */}
    {t >= T_BLAST ? (
      <group position={[-0.6, 1.5, -0.5]}>
        <Ball p={[0, fireR * 0.5, 0]} r={fireR} color="#ff5c1c" ink={0.05} />
        <Ball p={[0, fireR * 0.65, 0.3]} r={fireR * 0.62} color="#ffe259" ink={0} />
        <Ball p={[-0.4, fireR * 1.45 + age * 0.6, -0.3]} r={fireR * 1.15} color="#1f232b" ink={0.04} />
        <Glow p={[0, 1.8, 0.8]} r={fireR * 2.8} color="rgba(255,140,40,0.9)" o={clamp(1 - age * 0.25, 0.2, 0.85)} />
      </group>
    ) : null}
    {/* Shocked Sailor Jumping Back */}
    <Person p={[3.2, 0.05 + jump, 1.4]} h={2.5} look={sailorA} f={f} pose={{ mood: t >= T_BLAST ? "shock" : "worry", sweat: 1, nerv: 0.9, arms: t >= T_BLAST ? "head" : "up", air: jump > 0.1 ? 1 : 0 }} />
  </>);
};

/* =================== S4: Roosevelt Speech & Turning Point =================== */
const S4 = ({ t, f }: Ctx) => {
  const keys: Key[] = [
    { t: T_S4, pos: [2.2, 3.0, 8.6], look: [0, 2.5, -1.5], fov: 56 },
    { t: T_END, pos: [0.2, 2.8, 6.2], look: [0, 2.6, -1.2], fov: 48 },
  ];
  return (<>
    <Cam t={t} keys={keys} />
    <Lights warm="#ffe9cc" />
    <Floor kind="wood" a="#3a261a" b="#2e1d13" unit={2.2} />
    <WallDoor z={-5.8} W={24} kind="plain" a="#13192b" b="#13192b" base="#0b0e18" />
    {/* Large US Flag Backdrop */}
    <CanvasPlane p={[0, 4.4, -5.4]} s={[6.2, 3.8]} px={[620, 380]} frame="#222a40" draw={(c, W, H) => {
      c.fillStyle = "#b3242b"; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 6; i++) {
        c.fillStyle = "#f2f5fa";
        c.fillRect(0, (i * 2 + 1) * (H / 13), W, H / 13);
      }
      c.fillStyle = "#1d356b"; c.fillRect(0, 0, W * 0.42, H * 0.54);
      c.fillStyle = "#ffffff";
      for (let r = 0; r < 4; r++) for (let k = 0; k < 5; k++) {
        c.beginPath(); c.arc(28 + k * 48, 26 + r * 44, 5, 0, 7); c.fill();
      }
    }} />
    <SpotCone p={[0, 8.5, -1.0]} h={8.6} r={3.6} color="#fff1c4" o={0.18} />
    {/* Roosevelt behind Lectern */}
    <Person p={[0, 0.2, -1.5]} h={2.95} look={roosevelt} f={f} pose={{ mood: "angry", arms: "point", armK: 0.9, lookX: 0 }} />
    <Box p={[0, 0.95, -0.7]} s={[2.1, 1.9, 1.1]} color="#5c381f" />
    <Cyl p={[0, 1.15, -0.1]} rt={0.36} h={0.08} rot={[Math.PI / 2, 0, 0]} color="#e0b84c" line={2} />
    <Dust t={t} area={[6, 6, 3]} color="rgba(255,235,190,0.6)" />
  </>);
};

export const PearlHarborToon: React.FC = () => (
  <AbsoluteFill style={{ background: "#0b101a" }}>
    <Audio src={staticFile("pearl-harbor-vo.mp3")} />
    <Scene first start={0} end={T_S2} bg="#e38c5b">{(c) => <S1 {...c} />}</Scene>
    <Scene start={T_S2} end={T_S3} trans="zoom" bg="#0e171b">{(c) => <S2 {...c} />}</Scene>
    <Scene start={T_S3} end={T_S4} trans="flash" bg="#38211f">{(c) => <S3 {...c} />}</Scene>
    <Scene start={T_S4} end={T_END} trans="ghost" bg="#111728">{(c) => <S4 {...c} />}</Scene>
    <KaraokeCaptions />
  </AbsoluteFill>
);
