import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { loadFont as loadMont } from "@remotion/google-fonts/Montserrat";
import { loadFont as loadJakarta } from "@remotion/google-fonts/PlusJakartaSans";

const { fontFamily: DISP } = loadMont("normal", { weights: ["700", "800", "900"], subsets: ["latin", "latin-ext"] });
const { fontFamily: SANS } = loadJakarta("normal", { weights: ["500", "600", "700", "800"], subsets: ["latin", "latin-ext"] });

const FPS = 30;
const W = 1080;
const H = 1920;
const s = (x: number) => Math.round(x * FPS);
const A = (n: string) => staticFile(`istova2/a/${n}`);
const I = (n: string) => staticFile(`istova2/${n}`);

/* ------------------------------------------------------------------ tokens */
const C = {
  night: "#0F1115",
  slate: "#1C1F26",
  concrete: "#E7E5E4",
  copper: "#C2622D",
  copperL: "#E8915A",
  teal: "#22D3EE",
  white: "#FAFAF9",
  mute: "#A8A29E",
};
const PHONE = "+90 534 878 42 22";

/* ------------------------------------------------- timeline (measured VO) */
type Scene = { k: string; lead: number; speech: number; file?: string; trim?: number; extra?: number };
const SCENES_DEF: Scene[] = [
  { k: "hook", lead: 0.45, speech: 3.3, file: "v1", extra: 0.35 },
  { k: "plan", lead: 0.3, speech: 4.7, file: "v2", extra: 0.35 },
  { k: "view", lead: 0.3, speech: 4.28, file: "v3", extra: 0.5 },
  { k: "inside", lead: 0.3, speech: 3.8, file: "v4", extra: 1.3 },
  { k: "secure", lead: 0.3, speech: 5.5, file: "n2" },
  { k: "amen", lead: 0.3, speech: 6.75, file: "n3", extra: 0.2 },
  { k: "transit", lead: 0.3, speech: 9.5, file: "n4" },
  { k: "invest", lead: 0.2, speech: 3.0, file: "invest", extra: 0.15 },
  { k: "end", lead: 0.3, speech: 4.75, file: "end", extra: 3.0 },
];
const TAIL = 0.25;
const OVER = 18;
const SC: Record<string, { from: number; dur: number; lead: number }> = {};
let acc = 0;
for (const d of SCENES_DEF) {
  const len = d.lead + d.speech + TAIL + (d.extra ?? 0);
  SC[d.k] = { from: s(acc), dur: s(len), lead: d.lead };
  acc += len;
}
export const ISTOVA2_TOTAL = s(acc);

const ease = Easing.bezier(0.16, 1, 0.3, 1);
const inOut = Easing.bezier(0.65, 0, 0.35, 1);
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const pr = (t: number, a: number, b: number, e = ease) => interpolate(t, [a, b], [0, 1], { ...cl, easing: e });
const useT = () => useCurrentFrame() / FPS;

/* ------------------------------------------------------------------ icons */
const ICONS: Record<string, React.ReactNode> = {
  park: <><rect x="3" y="3" width="18" height="18" rx="4" /><path d="M9 17V7h4a3 3 0 010 6H9" /></>,
  shield: <><path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z" /><path d="M8.5 12l2.5 2.5 4.5-5" /></>,
  cam: <><rect x="2" y="7" width="14" height="10" rx="2" /><path d="M16 11l6-3v8l-6-3" /></>,
  pool: <><path d="M2 16c2 0 2-1.5 4-1.5s2 1.5 4 1.5 2-1.5 4-1.5 2 1.5 4 1.5 2-1.5 4-1.5M2 20c2 0 2-1.5 4-1.5s2 1.5 4 1.5 2-1.5 4-1.5 2 1.5 4 1.5 2-1.5 4-1.5" /><path d="M8 14V5a2 2 0 014 0M14 14V5" /></>,
  gym: <path d="M6 7v10M18 7v10M3 9.5v5M21 9.5v5M6 12h12" />,
  sauna: <><path d="M7 21c0-3 3-3 3-6s-3-3-3-6M12 21c0-3 3-3 3-6s-3-3-3-6M17 21c0-3 3-3 3-6s-3-3-3-6" /></>,
  kids: <><circle cx="12" cy="5" r="2.5" /><path d="M12 8v7M8 11h8M9 22l3-7 3 7" /></>,
  tree: <><path d="M12 22v-6" /><path d="M12 2l6 9h-3l4 5H5l4-5H6z" /></>,
  cup: <><path d="M4 8h13v6a5 5 0 01-5 5H9a5 5 0 01-5-5z" /><path d="M17 10h2a2 2 0 010 4h-2M8 2v3M12 2v3" /></>,
  event: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 2v5M16 2v5" /><path d="M9 15l2 2 4-4" /></>,
  metro: <><rect x="5" y="3" width="14" height="14" rx="4" /><path d="M5 10h14M8 21l2-4M16 21l-2-4" /></>,
  road: <><path d="M8 3L4 21M16 3l4 18" /><path d="M12 4v3M12 10v3M12 16v3" /></>,
  bus: <><rect x="4" y="3" width="16" height="15" rx="3" /><path d="M4 11h16M8 21v-3M16 21v-3" /></>,
  city: <><path d="M3 21V9l5-3v15M8 21V4l7 3v14M15 21v-9l6 2v7M2 21h20" /></>,
  key: <><circle cx="8" cy="8" r="4.5" /><path d="M11.2 11.2L20 20M16 16l2.5-2.5M18 18l2-2" /></>,
  chart: <><path d="M3 21h18" /><path d="M6 17v-5M11 17V8M16 17v-7M4 9l5-4 5 3 6-5" /></>,
  phone: <path d="M5 3h4l2 5-2.5 1.5a11 11 0 006 6L16 13l5 2v4a2 2 0 01-2 2A16 16 0 013 5a2 2 0 012-2z" />,
  sofa: <><path d="M4 11V8a2 2 0 012-2h12a2 2 0 012 2v3" /><path d="M2 12a2 2 0 014 0v2h12v-2a2 2 0 014 0v5H2z" /></>,
  pin: <><path d="M12 22s7-7 7-12a7 7 0 00-14 0c0 5 7 12 7 12z" /><circle cx="12" cy="10" r="2.5" /></>,
};
const Icon: React.FC<{ n: string; size?: number; color?: string; sw?: number }> = ({ n, size = 44, color = C.white, sw = 2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
    {ICONS[n]}
  </svg>
);

/* ------------------------------------------------------------ 3D media */
const Photo3D: React.FC<{
  src: string; t0?: number; len?: number; ry?: [number, number]; rx?: [number, number]; z?: [number, number]; y?: [number, number];
  pos?: string; wide?: [number, number]; dim?: number; grade?: boolean;
}> = ({ src, t0 = 0, len = 6, ry = [-6, 6], rx = [3, -2], z = [1.2, 1.3], y = [0, 0], pos = "50% 50%", wide, dim = 0, grade }) => {
  const t = useT();
  const p = pr(t, t0, t0 + len, Easing.inOut(Easing.sin));
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: C.night, perspective: 1300 }}>
      <AbsoluteFill style={{ transform: `translateY(${interpolate(p, [0, 1], y)}px) rotateY(${interpolate(p, [0, 1], ry)}deg) rotateX(${interpolate(p, [0, 1], rx)}deg) scale(${interpolate(p, [0, 1], z)})` }}>
        <Img
          src={src}
          style={{
            width: "100%", height: "100%", objectFit: "cover",
            objectPosition: wide ? `${interpolate(p, [0, 1], wide)}% 50%` : pos,
            filter: grade ? `contrast(1.12) saturate(1.3) brightness(${1.06 - dim})` : `contrast(1.08) saturate(1.12) brightness(${1.04 - dim})`,
          }}
        />
        {grade && (
          <>
            <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(70,130,230,.45) 0%, rgba(120,170,240,.15) 30%, rgba(255,255,255,0) 50%)", mixBlendMode: "multiply" }} />
            <AbsoluteFill style={{ background: `radial-gradient(circle at ${70 + 4 * Math.sin(t * 0.6)}% 18%, rgba(255,200,140,.6) 0%, rgba(255,170,90,0) 35%)`, mixBlendMode: "screen" }} />
          </>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** blueprint grid that draws itself */
const Blueprint: React.FC<{ opacity?: number; at?: number }> = ({ opacity = 0.18, at = 0 }) => {
  const t = useT();
  const p = pr(t, at, at + 1.2, inOut);
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity }}>
      {Array.from({ length: 13 }).map((_, i) => <line key={`v${i}`} x1={i * 90} y1={0} x2={i * 90} y2={H * p} stroke={C.white} strokeWidth={1.2} />)}
      {Array.from({ length: 22 }).map((_, i) => <line key={`h${i}`} x1={0} y1={i * 90} x2={W * p} y2={i * 90} stroke={C.white} strokeWidth={1.2} />)}
    </svg>
  );
};

/* ------------------------------------------------------------ 3D text */
const ext = (depth: number, col: string) => {
  const arr: string[] = [];
  for (let i = 1; i <= depth; i++) arr.push(`${i * 0.7}px ${i}px 0 ${col}`);
  arr.push(`${depth}px ${depth + 10}px 28px rgba(0,0,0,.55)`);
  return arr.join(",");
};

const Text3D: React.FC<{ at: number; children: React.ReactNode; size?: number; color?: string; side?: string; depth?: number; style?: React.CSSProperties }> = ({ at, children, size = 110, color = C.white, side = "#6B3416", depth = 9, style }) => {
  const f = useCurrentFrame();
  const sp = spring({ frame: f - s(at), fps: FPS, config: { damping: 15, stiffness: 120, mass: 0.8 } });
  return (
    <div style={{ perspective: 1200, ...style }}>
      <div style={{ fontFamily: DISP, fontWeight: 800, fontSize: size, lineHeight: 1, color, textShadow: ext(depth, side), opacity: Math.min(1, sp * 1.6), transform: `rotateX(${(1 - sp) * 85}deg) translateZ(${(1 - sp) * -260}px)`, transformOrigin: "50% 100%" }}>
        {children}
      </div>
    </div>
  );
};

const Tile: React.FC<{ at: number; icon: string; big: string; small?: string; accent?: string }> = ({ at, icon, big, small, accent = C.copper }) => {
  const f = useCurrentFrame();
  const sp = spring({ frame: f - s(at), fps: FPS, config: { damping: 13, stiffness: 140 } });
  return (
    <div style={{ perspective: 1100 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 22, padding: "18px 28px", borderRadius: 26, background: "rgba(15,17,21,.86)", backdropFilter: "blur(12px)", border: `2px solid ${accent}`, boxShadow: `0 10px 0 ${accent === C.copper ? "#5E2D12" : "#0E6A78"}, 0 26px 50px rgba(0,0,0,.45)`, transform: `rotateX(${(1 - sp) * -100}deg)`, transformOrigin: "50% 0%", opacity: Math.min(1, sp * 2) }}>
        <div style={{ width: 76, height: 76, borderRadius: 20, background: accent, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <Icon n={icon} size={44} color={C.night} sw={2.3} />
        </div>
        <div>
          <div style={{ fontFamily: DISP, fontWeight: 800, fontSize: 40, color: C.white, lineHeight: 1.05 }}>{big}</div>
          {small && <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 30, color: C.mute }}>{small}</div>}
        </div>
      </div>
    </div>
  );
};

const Kicker: React.FC<{ at: number; text: string; color?: string }> = ({ at, text, color = C.copperL }) => {
  const t = useT();
  const p = pr(t, at, at + 0.6);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14, opacity: p }}>
      {[0, 1, 2].map((i) => <div key={i} style={{ width: 8, height: 34 * pr(t, at + i * 0.08, at + 0.5 + i * 0.08), background: color, borderRadius: 2 }} />)}
      <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, letterSpacing: 8, color, marginLeft: 6 }}>{text}</span>
    </div>
  );
};

const Shade: React.FC<{ top?: number; bottom?: number; mid?: number }> = ({ top = 0.5, bottom = 0.93, mid = 44 }) => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(15,17,21,${top}) 0%, rgba(15,17,21,0) 22%, rgba(15,17,21,0) ${mid}%, rgba(15,17,21,${bottom * 0.8}) ${mid + 20}%, rgba(15,17,21,${bottom}) 100%)` }} />
);

/* ------------------------------------------------- transitions */
type Tr = "none" | "fins" | "elevator" | "truck" | "crane" | "diag" | "fly" | "cube" | "flip";
const TR: Record<string, Tr> = {
  hook: "none", plan: "elevator", view: "crane", inside: "cube", secure: "fins", amen: "flip",
  transit: "diag", invest: "cube", end: "truck",
};
/** drone-style move for both leaving + arriving scenes */
const droneTf = (type: Tr, p: number, dir: "in" | "out") => {
  const q = dir === "in" ? 1 - p : p;
  const g = dir === "in" ? 1 : -1;
  const bank = Math.sin(Math.PI * p) * 4;
  if (type === "truck") return `translateX(${g * q * W}px) rotateY(${-g * q * 32}deg) rotateZ(${bank}deg)`;
  if (type === "crane") return `translateY(${-g * q * H}px) rotateX(${-g * q * 28}deg)`;
  if (type === "diag") return `translate(${g * q * W * 0.9}px, ${-g * q * H * 0.6}px) rotateY(${-g * q * 24}deg) rotateX(${-g * q * 16}deg) rotateZ(${bank * 1.5}deg)`;
  if (type === "fly") return dir === "in" ? `translateZ(${-q * 2200}px)` : `translateZ(${q * 700}px)`;
  if (type === "cube") return `translateZ(${-W / 2}px) rotateY(${(dir === "in" ? 1 : -1) * q * 90}deg) translateZ(${W / 2}px)`;
  if (type === "flip") return dir === "in" ? `rotateX(${-q * 100}deg)` : `rotateX(${q * 100}deg)`;
  return "none";
};
const isDrone = (t: Tr) => t === "truck" || t === "crane" || t === "diag" || t === "fly" || t === "cube" || t === "flip";

/** copper façade fins (louvers) — close over old scene, open on the new one */
const Fins: React.FC<{ p: number }> = ({ p }) => {
  const N = 8;
  const close = p < 0.5 ? p / 0.5 : 1 - (p - 0.5) / 0.5; // 0→1→0
  return (
    <AbsoluteFill style={{ perspective: 1400, pointerEvents: "none" }}>
      {Array.from({ length: N }).map((_, i) => {
        const d = Math.min(1, Math.max(0, close * 1.25 - i * 0.03));
        return (
          <div key={i} style={{ position: "absolute", top: 0, bottom: 0, left: (i * W) / N, width: W / N + 1, background: `linear-gradient(90deg, ${C.copper}, #8A3F17 60%, ${C.copperL})`, transform: `rotateY(${(1 - d) * 90}deg)`, boxShadow: "inset -6px 0 12px rgba(0,0,0,.35)" }} />
        );
      })}
    </AbsoluteFill>
  );
};

/** brushed-metal elevator doors with floor display */
const Doors: React.FC<{ p: number }> = ({ p }) => {
  const close = p < 0.5 ? Easing.out(Easing.cubic)(p / 0.5) : 1 - Easing.in(Easing.cubic)((p - 0.5) / 0.5);
  const panel = (left: boolean) => (
    <div style={{ position: "absolute", top: 0, bottom: 0, width: W / 2, left: left ? (-W / 2) * (1 - close) : W / 2 + (W / 2) * (1 - close), background: "linear-gradient(90deg, #9CA3AF, #E5E7EB 30%, #A1A1AA 55%, #D4D4D8 80%, #9CA3AF)", boxShadow: left ? "inset -4px 0 0 #52525B" : "inset 4px 0 0 #52525B" }} />
  );
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {panel(true)}
      {panel(false)}
      <div style={{ position: "absolute", left: W / 2 - 110, top: 200, width: 220, padding: "14px 0", borderRadius: 16, background: "#111", textAlign: "center", fontFamily: DISP, fontWeight: 800, fontSize: 70, color: "#F87171", opacity: close, boxShadow: "0 0 30px rgba(248,113,113,.4)" }}>▲ 12</div>
    </AbsoluteFill>
  );
};

const Stage: React.FC<{ k: string; next?: string; children: React.ReactNode }> = ({ k, next, children }) => {
  const f = useCurrentFrame();
  const dur = SC[k].dur;
  const inT = TR[k];
  const outT = next ? TR[next] : "none";
  let transform = "none";
  let opacity = 1;
  let blur = 0;
  let overlay: React.ReactNode = null;
  if (inT !== "none" && f < OVER) {
    const p = interpolate(f, [0, OVER], [0, 1], { ...cl, easing: inOut });
    if (isDrone(inT)) {
      transform = droneTf(inT, p, "in");
      blur = Math.sin(Math.PI * p) * 12 * (1 - p);
      if (inT === "fly") opacity = p;
    } else {
      opacity = p < 0.5 ? 0 : 1;
      overlay = inT === "fins" ? <Fins p={p} /> : <Doors p={p} />;
    }
  } else if (next && f >= dur && isDrone(outT)) {
    const p = interpolate(f, [dur, dur + OVER], [0, 1], { ...cl, easing: inOut });
    transform = droneTf(outT, p, "out");
    blur = Math.sin(Math.PI * p) * 12;
    if (outT === "fly") opacity = 1 - p;
  }
  return (
    <AbsoluteFill style={{ perspective: 1600, zIndex: 0 }}>
      <AbsoluteFill style={{ transform, opacity, filter: blur > 0.3 ? `blur(${blur}px)` : undefined, overflow: "hidden", transformOrigin: inT === "flip" && f < OVER ? "50% 0%" : outT === "flip" && f >= dur ? "50% 100%" : "50% 50%", backfaceVisibility: "hidden" }}>{children}</AbsoluteFill>
      {overlay}
    </AbsoluteFill>
  );
};

/* ================================================================ SCENES */

/** 1 — HOOK: render pan, İSTOVA rises behind copper fins */
const Hook: React.FC = () => {
  const t = useT();
  const L = SC.hook.lead;
  const letters = "İSTOVA".split("");
  return (
    <AbsoluteFill>
      <Photo3D src={A("s1.jpg")} len={4.5} wide={[20, 70]} ry={[-6, 6]} rx={[4, 0]} z={[1.15, 1.25]} />
      <Blueprint opacity={0.12} />
      <Shade top={0.45} bottom={0.95} mid={40} />
      <AbsoluteFill style={{ padding: "0 60px", justifyContent: "flex-end", paddingBottom: 330 }}>
        <Kicker at={L} text="KAĞITHANE · İSTANBUL" />
        <div style={{ display: "flex", perspective: 1000, marginTop: 10 }}>
          {letters.map((ch, i) => {
            const p = pr(t, L + 0.05 + i * 0.07, L + 0.8 + i * 0.07);
            return (
              <span key={i} style={{ fontFamily: DISP, fontWeight: 800, fontSize: 158, lineHeight: 1.05, color: C.white, display: "inline-block", textShadow: ext(12, "#6B3416"), opacity: p, transform: `translateY(${(1 - p) * 140}px) rotateX(${(1 - p) * -90}deg)`, transformOrigin: "50% 100%" }}>{ch}</span>
            );
          })}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 22, marginTop: 14 }}>
          <Text3D at={L + 2.0} size={96} color={C.copperL} side="#5E2D12" depth={7} style={{ whiteSpace: "nowrap" }}>2+1 DAİRE</Text3D>
          <div style={{ transform: `scale(${spring({ frame: useCurrentFrame() - s(L + 2.3), fps: FPS, config: { damping: 11 } })})`, padding: "10px 26px", borderRadius: 14, background: C.teal, fontFamily: SANS, fontWeight: 800, fontSize: 38, letterSpacing: 5, color: C.night }}>SATILIK</div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 2 — PLAN: floor indicator to 12 + 2+1 floor plan + brüt/net */
const Plan: React.FC = () => {
  const t = useT();
  const L = SC.plan.lead;
  const floor = Math.max(1, Math.min(12, Math.floor(1 + 11 * pr(t, L, L + 1.0, Easing.out(Easing.quad)))));
  const draw = pr(t, L + 0.9, L + 2.4, inOut);
  const brut = Math.round(125 * pr(t, L + 1.47, L + 2.4, Easing.out(Easing.cubic)));
  const net = Math.round(86 * pr(t, L + 2.98, L + 3.8, Easing.out(Easing.cubic)));
  const path = "M100 80 H900 V640 H540 V470 H100 Z M100 300 H400 M400 80 V470 M640 80 V300 H900 M640 300 V470 H900";
  const card = (at: number, lab: string, v: number, accent: string) => {
    const p = pr(t, at, at + 0.6);
    return (
      <div style={{ flex: 1, padding: "18px 26px", borderRadius: 28, background: "rgba(15,17,21,.85)", border: `3px solid ${accent}`, opacity: p, transform: `perspective(900px) rotateX(${(1 - p) * -90}deg)`, transformOrigin: "50% 0%", boxShadow: `0 10px 0 ${accent === C.teal ? "#0E6A78" : "#5E2D12"}` }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 32, letterSpacing: 6, color: accent }}>{lab}</div>
        <div style={{ fontFamily: DISP, fontWeight: 800, fontSize: 120, lineHeight: 1, color: C.white, whiteSpace: "nowrap" }}>{v}<span style={{ fontSize: 56, color: accent }}> m²</span></div>
      </div>
    );
  };
  return (
    <AbsoluteFill style={{ background: C.night }}>
      <AbsoluteFill style={{ opacity: 0.4 }}>
        <Photo3D src={A("living.jpg")} len={4.5} z={[1.2, 1.3]} dim={0.2} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "rgba(15,17,21,.6)" }} />
      <Blueprint opacity={0.14} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 240 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 30, padding: "20px 44px", borderRadius: 30, background: "#0A0A0A", border: "3px solid #3F3F46", boxShadow: "0 0 50px rgba(248,113,113,.25)" }}>
          <div style={{ fontFamily: DISP, fontSize: 80, color: "#F87171", transform: `translateY(${-8 * Math.abs(Math.sin(t * 6)) * (floor < 12 ? 1 : 0)}px)` }}>▲</div>
          <div style={{ fontFamily: DISP, fontWeight: 800, fontSize: 190, lineHeight: 1, color: "#F87171", textShadow: "0 0 30px rgba(248,113,113,.7)", minWidth: 250, textAlign: "center" }}>{floor}</div>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 52, color: C.white, letterSpacing: 4 }}>.KAT</div>
        </div>
        <div style={{ marginTop: 18, fontFamily: SANS, fontWeight: 800, fontSize: 34, letterSpacing: 8, color: C.copperL, opacity: pr(t, L + 0.9, L + 1.4) }}>YÜKSEK KAT AVANTAJI</div>
      </AbsoluteFill>
      <AbsoluteFill style={{ perspective: 1300, alignItems: "center", paddingTop: 640 }}>
        <div style={{ position: "relative", width: 1000, height: 720, transform: `rotateX(${44 - 10 * draw}deg) rotateZ(${-6 + 4 * Math.sin(t * 0.7)}deg)`, transformStyle: "preserve-3d" }}>
          <svg width={1000} height={720}>
            <path d={path} fill={`rgba(194,98,45,${0.16 * draw})`} stroke={C.copperL} strokeWidth={10} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
          </svg>
          <div style={{ position: "absolute", left: 130, top: 120, fontFamily: SANS, fontWeight: 700, fontSize: 30, color: C.mute, opacity: draw }}>SALON</div>
          <div style={{ position: "absolute", left: 670, top: 120, fontFamily: SANS, fontWeight: 700, fontSize: 30, color: C.mute, opacity: draw }}>YATAK ODASI</div>
          <div style={{ position: "absolute", left: 720, top: 360, fontFamily: SANS, fontWeight: 700, fontSize: 30, color: C.mute, opacity: draw }}>ODA</div>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ justifyContent: "flex-end", padding: "0 60px", paddingBottom: 280 }}>
        <div style={{ display: "flex", gap: 24 }}>
          {card(L + 1.47, "BRÜT", brut, C.copperL)}
          {card(L + 2.98, "NET", net, C.teal)}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 3 — VIEW: Belgrad forest — illustrated layered forest seen through a 3D black window frame */
const View: React.FC = () => {
  const t = useT();
  const L = SC.view.lead;
  const fly = pr(t, 0.1, L + 1.6, inOut);
  const layer = (k: number, col: string, base: number, amp: number, seed: number) => {
    let d = `M0 1920 L0 ${base}`;
    for (let x = 0; x <= 1080; x += 36) {
      const tree = Math.abs(Math.sin(x * 0.05 + seed)) * amp + Math.abs(Math.sin(x * 0.013 + seed * 2)) * amp * 0.8;
      d += ` L${x} ${base - tree} L${x + 18} ${base - tree - 26 - (k * 6)} L${x + 36} ${base - tree}`;
    }
    d += " L1080 1920 Z";
    const px = (1 - fly) * (60 + k * 50) * (k % 2 ? 1 : -1) + Math.sin(t * 0.5 + k) * 8;
    return <path key={k} d={d} fill={col} transform={`translate(${px} ${(1 - fly) * (220 - k * 40)})`} />;
  };
  const frame = interpolate(fly, [0, 1], [1, 2.6]);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #7DB7E8 0%, #BFE0F5 38%, #F4E7C8 56%, #2F5D3A 57%)" }}>
      {/* sun */}
      <div style={{ position: "absolute", left: 700, top: 620, width: 220, height: 220, borderRadius: "50%", background: "radial-gradient(circle, #FFF4D6, rgba(255,220,150,0) 70%)" }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {layer(0, "#5E8C6A", 1080, 70, 1)}
        {layer(1, "#3F6E4C", 1180, 90, 2.3)}
        {layer(2, "#2B5237", 1300, 110, 3.7)}
        {layer(3, "#1B3A26", 1440, 130, 5.1)}
      </svg>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(15,17,21,0) 55%, rgba(15,17,21,.85) 85%)" }} />
      {/* black window frame flying past the camera */}
      <AbsoluteFill style={{ perspective: 1200, alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
        <div style={{ width: 760, height: 1100, border: "34px solid #141414", borderRadius: 10, boxShadow: "0 0 0 2000px rgba(235,235,232,.96)", transform: `scale(${frame})`, opacity: 1 - pr(fly, 0.85, 1), position: "relative" }}>
          <div style={{ position: "absolute", left: "50%", top: 0, bottom: 0, width: 20, marginLeft: -10, background: "#141414" }} />
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ padding: "0 60px", paddingTop: 260 }}>
        <Kicker at={L} text="YÜKSEK KAT AVANTAJI" color={C.night} />
      </AbsoluteFill>
      <AbsoluteFill style={{ padding: "0 60px", justifyContent: "flex-end", paddingBottom: 290 }}>
        <Text3D at={L + 1.67} size={110} color={C.white} side="#1B3A26">BELGRAD</Text3D>
        <Text3D at={L + 1.9} size={92} color="#86EFAC" side="#14532D" style={{ whiteSpace: "nowrap" }}>ORMANLARI</Text3D>
        <Text3D at={L + 3.38} size={46} color={C.white} side="#1B3A26" depth={4} style={{ marginTop: 14, whiteSpace: "nowrap" }}>Açık & ferah manzara</Text3D>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 3 — INSIDE: rooms on a rotating 3D cube, one face per room (synced to VO) */
const ROOMS: [string, string, number][] = [
  ["living.jpg", "AYDINLIK SALON", 0],
  ["room.jpg", "GÜN IŞIĞI", 0.9],
  ["kitchen.jpg", "MODERN MUTFAK", 1.78],
  ["bath.jpg", "ŞIK BANYOLAR", 2.81],
  ["shower.jpg", "DUŞAKABİN", 3.45],
  ["bed.jpg", "YATAK ODASI", 4.1],
];
const Inside: React.FC = () => {
  const t = useT();
  const L = SC.inside.lead;
  let turn = 0;
  ROOMS.forEach(([, , at], i) => { if (i > 0) turn += pr(t, L + at - 0.15, L + at + 0.35, inOut); });
  const idx = Math.min(ROOMS.length - 1, Math.round(turn));
  const D = 380; // half depth of the cube (face width 760)
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 50%, ${C.slate}, ${C.night} 70%)` }}>
      <Blueprint opacity={0.1} />
      <AbsoluteFill style={{ perspective: 1600, alignItems: "center", justifyContent: "center", paddingTop: 120 }}>
        <div style={{ position: "relative", width: 760, height: 1000, transformStyle: "preserve-3d", transform: `translateZ(${-D}px) rotateX(-6deg) rotateY(${-turn * 90 + Math.sin(t * 0.9) * 6}deg)` }}>
          {ROOMS.map(([im], i) => {
            const vis = Math.abs(turn - i) < 1.2;
            if (!vis) return null;
            return (
              <div key={im} style={{ position: "absolute", inset: 0, transform: `rotateY(${i * 90}deg) translateZ(${D}px)`, borderRadius: 30, overflow: "hidden", border: `6px solid ${C.white}`, boxShadow: "0 50px 90px rgba(0,0,0,.6)", backfaceVisibility: "hidden" }}>
                <Img src={A(im)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "contrast(1.08) saturate(1.1) brightness(1.06)" }} />
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ padding: "0 60px", paddingTop: 250 }}>
        <Kicker at={L} text="İÇ MEKAN" />
      </AbsoluteFill>
      {/* room label */}
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 250 }}>
        <div key={idx} style={{ padding: "16px 40px", borderRadius: 20, background: C.copper, boxShadow: "0 10px 0 #5E2D12, 0 30px 60px rgba(0,0,0,.5)", fontFamily: DISP, fontWeight: 900, fontSize: 54, letterSpacing: 2, color: C.white, whiteSpace: "nowrap", transform: `perspective(800px) rotateX(${(1 - pr(t, L + ROOMS[idx][2], L + ROOMS[idx][2] + 0.4)) * -90}deg)`, transformOrigin: "50% 0%" }}>{ROOMS[idx][1]}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 4 — SECURITY & POOL: courtyard top view + olympic lanes */
const Secure: React.FC = () => {
  const t = useT();
  const L = SC.secure.lead;
  const lanes = pr(t, L + 4.15, L + 5.0, inOut);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ perspective: 1500 }}>
        <AbsoluteFill style={{ transformOrigin: "0% 50%", transform: `rotateY(${-pr(t, L + 1.2, L + 1.9, inOut) * 100}deg)`, zIndex: 2, backfaceVisibility: "hidden" }}>
          <Photo3D src={A("s2.jpg")} len={2.2} ry={[6, -2]} rx={[10, 4]} z={[1.15, 1.25]} grade />
        </AbsoluteFill>
        <AbsoluteFill style={{ zIndex: 1 }}>
          <Photo3D src={A("s3c.jpg")} t0={L + 1.2} len={5} wide={[20, 70]} ry={[-6, 6]} z={[1.15, 1.25]} grade />
        </AbsoluteFill>
      </AbsoluteFill>
      <Shade top={0.45} bottom={0.95} mid={36} />
      {/* olympic lanes overlay */}
      <AbsoluteFill style={{ perspective: 1200, alignItems: "center", paddingTop: 360, opacity: lanes }}>
        <div style={{ width: 880, height: 440, borderRadius: 26, background: "linear-gradient(180deg, #0891B2, #155E75)", border: `6px solid ${C.white}`, transform: `rotateX(${55 - 15 * lanes}deg)`, overflow: "hidden", boxShadow: "0 40px 80px rgba(0,0,0,.5)" }}>
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={i} style={{ position: "absolute", left: 0, right: 0, top: ((i + 1) * 440) / 8, height: 6, background: `repeating-linear-gradient(90deg, ${C.white} 0 24px, #F87171 24px 48px)`, transform: `scaleX(${lanes})`, transformOrigin: "left" }} />
          ))}
          <div style={{ position: "absolute", right: 24, top: 18, fontFamily: DISP, fontWeight: 800, fontSize: 56, color: C.white }}>OLİMPİK</div>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ padding: "0 60px", justifyContent: "flex-end", paddingBottom: 290, gap: 20 }}>
        <Kicker at={L} text="SİTE OLANAKLARI" />
        <Tile at={L + 0.08} icon="park" big="Kapalı Otopark" />
        <Tile at={L + 1.36} icon="cam" big="7/24 Güvenlik" small="ve kamera sistemi" accent={C.teal} />
        <Tile at={L + 4.2} icon="pool" big="Olimpik Yüzme Havuzu" accent={C.teal} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 5 — AMENITIES: 3D tile wall over the courtyard */
const Amen: React.FC = () => {
  const t = useT();
  const L = SC.amen.lead;
  const tiles: [string, string, string, number][] = [
    ["gym", "Spor Salonu", "Eğitmen eşliğinde", 0],
    ["sauna", "Sauna", "", 2.42],
    ["kids", "Çocuk Oyun", "Alanı & Oyun Odası", 3.33],
    ["tree", "Yeşil Alanlar", "", 4.75],
    ["cup", "Kafeteryalar", "", 5.8],
    ["event", "Etkinlik", "& Organizasyon", 6.3],
  ];
  const wallRot = interpolate(t, [0, 7.5], [18, -10], { ...cl, easing: Easing.inOut(Easing.sin) });
  return (
    <AbsoluteFill>
      <Photo3D src={A("s3c.jpg")} len={7.5} wide={[30, 70]} ry={[-6, 6]} z={[1.15, 1.25]} grade />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(15,17,21,.85), rgba(15,17,21,.55) 20%, rgba(15,17,21,.2) 30%, rgba(15,17,21,.88) 48%)" }} />
      <AbsoluteFill style={{ padding: "0 60px", paddingTop: 270 }}>
        <Kicker at={0.2} text="SOSYAL YAŞAM" />
      </AbsoluteFill>
      <AbsoluteFill style={{ perspective: 1500, alignItems: "center", justifyContent: "flex-end", paddingBottom: 290 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22, width: 960, transform: `rotateY(${wallRot}deg) rotateX(8deg)`, transformStyle: "preserve-3d" }}>
          {tiles.map(([ic, a, b, at]) => {
            const f = useCurrentFrame();
            const sp = spring({ frame: f - s(L + at), fps: FPS, config: { damping: 13, stiffness: 140 } });
            const lit = t >= L + at;
            return (
              <div key={a} style={{ height: 250, borderRadius: 32, padding: 26, background: lit ? `linear-gradient(150deg, ${C.copper}, #7A3714)` : "rgba(28,31,38,.85)", border: `3px solid ${lit ? C.copperL : "rgba(255,255,255,.12)"}`, display: "flex", flexDirection: "column", justifyContent: "space-between", transform: `translateZ(${sp * 40}px) rotateY(${(1 - sp) * 180}deg)`, boxShadow: lit ? "0 30px 60px rgba(194,98,45,.35)" : "none", backfaceVisibility: "hidden" }}>
                <Icon n={ic} size={70} color={lit ? C.white : C.copperL} sw={2} />
                <div>
                  <div style={{ fontFamily: DISP, fontWeight: 800, fontSize: 38, color: C.white, lineHeight: 1.05 }}>{a}</div>
                  {b && <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 28, color: lit ? "#FDE7D7" : C.mute }}>{b}</div>}
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 6 — TRANSIT: distance rings on a tilted 3D plane */
const Transit: React.FC = () => {
  const t = useT();
  const L = SC.transit.lead;
  const dests: [string, string, number, number, number, number, string][] = [
    // icon, label, value, unit-scale, angle, at, display
    ["city", "Taksim Meydanı", 6, 420, -40, 0, "6 km"],
    ["metro", "Metro İstasyonu", 1.6, 300, 60, 1.93, "1,6 km"],
    ["road", "TEM Otoyolu", 0.7, 190, 170, 4.54, "700 m"],
  ];
  const tilt = interpolate(t, [0, 10], [52, 40], cl);
  const spin = interpolate(t, [0, 10], [0, 30], cl);
  const bus = spring({ frame: useCurrentFrame() - s(L + 7.0), fps: FPS, config: { damping: 11, stiffness: 140 } });
  return (
    <AbsoluteFill style={{ background: C.night }}>
      <AbsoluteFill style={{ opacity: 0.35 }}>
        <Photo3D src={A("s8.jpg")} len={10} z={[1.2, 1.35]} dim={0.15} grade />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "rgba(15,17,21,.55)" }} />
      <AbsoluteFill style={{ padding: "0 60px", paddingTop: 260 }}>
        <Kicker at={0.2} text="ULAŞIM" color={C.teal} />
        <Text3D at={0.3} size={90}>MERKEZİ</Text3D>
        <Text3D at={0.5} size={96} color={C.copperL} side="#5E2D12">KONUM</Text3D>
      </AbsoluteFill>
      <AbsoluteFill style={{ perspective: 1300, alignItems: "center", paddingTop: 640 }}>
        <div style={{ position: "relative", width: 960, height: 960, transformStyle: "preserve-3d", transform: `rotateX(${tilt}deg) rotateZ(${spin}deg)` }}>
          {[190, 300, 420].map((r, i) => (
            <div key={r} style={{ position: "absolute", left: 480 - r, top: 480 - r, width: r * 2, height: r * 2, borderRadius: "50%", border: `3px dashed rgba(34,211,238,${0.5 - i * 0.1})`, transform: `scale(${pr(t, 0.2 + i * 0.15, 1 + i * 0.15)})` }} />
          ))}
          {/* center: İSTOVA */}
          <div style={{ position: "absolute", left: 430, top: 430, width: 100, height: 100, borderRadius: 999, background: C.copper, border: `8px solid ${C.white}`, boxShadow: `0 0 0 ${20 + 14 * Math.sin(t * 5)}px rgba(194,98,45,.3)` }} />
          {/* bus stop right at the gate */}
          <div style={{ position: "absolute", left: 540, top: 380, transform: `rotateZ(${-spin}deg) rotateX(-${tilt}deg) scale(${bus})`, transformOrigin: "0 100%" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 18px", borderRadius: 16, background: C.teal }}>
              <Icon n="bus" size={40} color={C.night} sw={2.4} /><span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, color: C.night, whiteSpace: "nowrap" }}>Durak hemen önünde</span>
            </div>
          </div>
          {dests.map(([ic, label, , r, ang, at, disp]) => {
            const p = pr(t, L + at, L + at + 0.9, inOut);
            const rad = (ang * Math.PI) / 180;
            const x = 480 + Math.cos(rad) * r * p;
            const y = 480 + Math.sin(rad) * r * p;
            return (
              <React.Fragment key={label}>
                <svg width={960} height={960} style={{ position: "absolute", inset: 0 }}>
                  <line x1={480} y1={480} x2={x} y2={y} stroke={C.copperL} strokeWidth={8} strokeLinecap="round" opacity={p > 0 ? 1 : 0} />
                </svg>
                <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-100%) rotateZ(${-spin}deg) rotateX(-${tilt}deg) scale(${p})`, transformOrigin: "50% 100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
                  <div style={{ padding: "10px 20px", borderRadius: 18, background: C.white, textAlign: "center", boxShadow: "0 8px 0 #A8A29E" }}>
                    <div style={{ fontFamily: DISP, fontWeight: 800, fontSize: 50, color: C.copper, lineHeight: 1, whiteSpace: "nowrap" }}>{disp}</div>
                    <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 28, color: C.night, whiteSpace: "nowrap" }}>{label}</div>
                  </div>
                  <div style={{ width: 66, height: 66, marginTop: 8, borderRadius: 999, background: C.night, border: `4px solid ${C.copperL}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Icon n={ic} size={36} color={C.copperL} sw={2.2} />
                  </div>
                </div>
              </React.Fragment>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 8 — INVEST: two 3D cards */
const Invest: React.FC = () => {
  const L = SC.invest.lead;
  const f = useCurrentFrame();
  const card = (at: number, icon: string, label: string, accent: string, x: number) => {
    const sp = spring({ frame: f - s(at), fps: FPS, config: { damping: 13, stiffness: 110 } });
    return (
      <div style={{ width: 420, height: 500, borderRadius: 40, background: "rgba(28,31,38,.92)", border: `3px solid ${accent}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 30, transform: `translateX(${x * (1 - sp)}px) rotateY(${(1 - sp) * (x > 0 ? -120 : 120) + (x > 0 ? -10 : 10)}deg)`, opacity: Math.min(1, sp * 2), boxShadow: `0 16px 0 ${accent === C.teal ? "#0E6A78" : "#5E2D12"}, 0 40px 80px rgba(0,0,0,.5)` }}>
        <div style={{ width: 170, height: 170, borderRadius: 999, background: accent, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon n={icon} size={100} color={C.night} sw={2.2} />
        </div>
        <div style={{ fontFamily: DISP, fontWeight: 800, fontSize: 50, color: C.white }}>{label}</div>
      </div>
    );
  };
  return (
    <AbsoluteFill>
      <Photo3D src={A("s1.jpg")} len={4} wide={[70, 40]} z={[1.25, 1.15]} dim={0.35} />
      <AbsoluteFill style={{ background: "rgba(15,17,21,.62)" }} />
      <AbsoluteFill style={{ perspective: 1500, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 40, paddingBottom: 120 }}>
        {card(L, "key", "OTURUM", C.teal, -500)}
        {card(L + 0.9, "chart", "YATIRIM", C.copper, 500)}
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 330 }}>
        <Text3D at={L + 2.08} size={78} color={C.white} style={{ whiteSpace: "nowrap" }}>İDEAL FIRSAT</Text3D>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 9 — END */
const End: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const L = SC.end.lead;
  const logo = spring({ frame: f - s(0.4), fps: FPS, config: { damping: 14, stiffness: 90 } });
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #FFFFFF 0%, #F6F1EA 100%)" }}>
      {/* subtle 3D floor grid */}
      <AbsoluteFill style={{ perspective: 900 }}>
        <div style={{ position: "absolute", left: -400, right: -400, bottom: -200, height: 900, transform: "rotateX(70deg)", backgroundImage: "linear-gradient(rgba(120,72,40,.18) 2px, transparent 2px), linear-gradient(90deg, rgba(120,72,40,.18) 2px, transparent 2px)", backgroundSize: "90px 90px", backgroundPosition: `0 ${t * 40}px` }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 300, perspective: 1300 }}>
        <div style={{ transform: `rotateY(${(1 - logo) * 90}deg) scale(${0.75 + 0.25 * logo})`, opacity: Math.min(1, logo * 1.5) }}>
          <Img src={I("r/logo_dark.png")} style={{ width: 640 }} />
        </div>
        <div style={{ marginTop: 70, textAlign: "center", fontFamily: DISP, fontWeight: 900, fontSize: 72, color: "#1A1A1A", letterSpacing: 1, opacity: pr(t, L, L + 0.6), transform: `translateY(${(1 - pr(t, L, L + 0.6)) * 30}px)` }}>DETAYLI BİLGİ</div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 40, color: "#6B4A33", marginTop: 10, opacity: pr(t, L + 1.0, L + 1.6) }}>ve daireyi yerinde görmek için</div>
        {/* phone: static, no motion */}
        <div style={{ marginTop: 70, borderRadius: 26, background: "#1A1A1A", padding: "30px 56px", display: "flex", alignItems: "center", gap: 22, boxShadow: "0 12px 0 #6B4A33, 0 30px 60px rgba(0,0,0,.25)" }}>
          <Icon n="phone" size={56} color="#C08A5B" sw={2.4} />
          <span style={{ fontFamily: DISP, fontWeight: 800, fontSize: 62, color: C.white, whiteSpace: "nowrap", letterSpacing: 1 }}>{PHONE}</span>
        </div>
        <div style={{ marginTop: 44, fontFamily: SANS, fontWeight: 800, fontSize: 34, letterSpacing: 10, color: "#6B4A33" }}>İSTOVA · KAĞITHANE</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ===================================================== persistent chrome */
const Chrome: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const endAt = SC.end.from;
  if (f >= endAt + OVER) return null;
  const intro = pr(t, 0.3, 1.1);
  const prog = f / endAt;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 44, top: 48, padding: "12px 20px", borderRadius: 20, background: "rgba(255,255,255,.95)", boxShadow: "0 10px 30px rgba(0,0,0,.3)", opacity: intro }}>
        <Img src={I("r/logo_dark.png")} style={{ width: 170, display: "block" }} />
      </div>
      <div style={{ position: "absolute", right: 48, top: 64, padding: "10px 24px", borderRadius: 999, background: C.copper, fontFamily: SANS, fontWeight: 800, fontSize: 30, letterSpacing: 4, color: C.white, opacity: intro }}>SATILIK 2+1</div>
      <div style={{ position: "absolute", left: 60, bottom: 108, fontFamily: DISP, fontWeight: 800, fontSize: 36, letterSpacing: 1, color: C.white, padding: "8px 18px", borderRadius: 12, background: "rgba(15,17,21,.7)" }}>{PHONE}</div>
      <div style={{ position: "absolute", left: 60, right: 60, bottom: 70, height: 8, display: "flex", gap: 6, opacity: intro }}>
        {Array.from({ length: 24 }).map((_, i) => (
          <div key={i} style={{ flex: 1, borderRadius: 3, background: i / 24 < prog ? C.copperL : "rgba(255,255,255,.18)" }} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* ================================================================= ROOT */
const COMP: Record<string, React.FC> = { hook: Hook, plan: Plan, view: View, inside: Inside, secure: Secure, amen: Amen, transit: Transit, invest: Invest, end: End };

export const Istova2: React.FC = () => {
  const total = ISTOVA2_TOTAL;
  return (
    <AbsoluteFill style={{ background: C.night }}>
      {SCENES_DEF.map((d, i) => {
        const S = COMP[d.k];
        const sc = SC[d.k];
        const next = SCENES_DEF[i + 1]?.k;
        return (
          <Sequence key={d.k} from={sc.from} durationInFrames={sc.dur + (next ? OVER : 0)} name={d.k}>
            <Stage k={d.k} next={next}>
              <S />
            </Stage>
          </Sequence>
        );
      })}
      <Chrome />
      {SCENES_DEF.filter((d) => d.file).map((d) => (
        <Sequence key={`a-${d.k}`} from={SC[d.k].from + s(d.lead)} durationInFrames={s(d.speech + 0.3)} name={`vo-${d.k}`}>
          <Audio src={I(`vo/${d.file}.mp3`)} startFrom={d.trim ? s(d.trim) : 0} />
        </Sequence>
      ))}
      <Audio src={I("music.mp3")} volume={(f) => {
        const a = SC.plan.from, b = SC.inside.from;
        const boost = 0 * (a + b);
        return interpolate(f, [0, 20, total - 60, total - 5], [0, 0.17, 0.17, 0], cl) * (1 + 1.3 * boost);
      }} />
    </AbsoluteFill>
  );
};
