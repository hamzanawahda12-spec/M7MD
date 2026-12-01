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
import { loadFont as loadUnbounded } from "@remotion/google-fonts/Unbounded";
import { loadFont as loadManrope } from "@remotion/google-fonts/Manrope";

const { fontFamily: DISP } = loadUnbounded("normal", { weights: ["600", "700", "800", "900"], subsets: ["latin", "latin-ext"] });
const { fontFamily: SANS } = loadManrope("normal", { weights: ["500", "600", "700", "800"], subsets: ["latin", "latin-ext"] });

const FPS = 30;
const W = 1080;
const H = 1920;
const s = (x: number) => Math.round(x * FPS);
const A = (n: string) => staticFile(`batisehir/a/${n}`);
const B = (n: string) => staticFile(`batisehir/${n}`);

/* ------------------------------------------------------------------ tokens */
const C = {
  ink: "#0B0F19",
  graphite: "#1F2937",
  yellow: "#FFC20E",
  amber: "#F59E0B",
  sky: "#7DD3FC",
  white: "#F8FAFC",
  mist: "#CBD5E1",
};
const PHONE = "+90 534 878 42 22";

/* -------------------------------------------- timeline from measured VO */
type Line = [key: string, lead: number, dur: number, file: string];
const LINES: Line[] = [
  ["hook", 0.45, 4.0, "l1"],
  ["land", 0.35, 5.55, "l2"],
  ["pools", 0.35, 4.95, "l3"],
  ["social", 0.35, 5.14, "l4"],
  ["amen", 0.35, 5.36, "l5"],
  ["secure", 0.35, 3.9, "l6"],
  ["home", 0.35, 4.9, "l7"],
  ["near", 0.35, 5.4, "l8"],
  ["transit", 0.35, 6.35, "l9"],
  ["end", 0.35, 6.55, "l10"],
];
const TAIL = 0.3;
const OVER = 16;
const SC: Record<string, { from: number; dur: number; lead: number; file: string }> = {};
let acc = 0;
for (const [k, lead, dur, file] of LINES) {
  const len = lead + dur + TAIL + (k === "end" ? 3.0 : 0);
  SC[k] = { from: s(acc), dur: s(len), lead, file };
  acc += len;
}
export const BATISEHIR_TOTAL = s(acc);

const ease = Easing.bezier(0.16, 1, 0.3, 1);
const inOut = Easing.bezier(0.65, 0, 0.35, 1);
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const pr = (t: number, a: number, b: number, e = ease) => interpolate(t, [a, b], [0, 1], { ...cl, easing: e });
const useT = () => useCurrentFrame() / FPS;

/* ------------------------------------------------------------------ icons */
const ICONS: Record<string, React.ReactNode> = {
  road: <><path d="M8 3L4 21M16 3l4 18" /><path d="M12 4v3M12 10v3M12 16v3" /></>,
  tree: <><path d="M12 22v-6" /><path d="M12 2l6 9h-3l4 5H5l4-5H6z" /></>,
  pool: <><path d="M2 16c2 0 2-1.5 4-1.5s2 1.5 4 1.5 2-1.5 4-1.5 2 1.5 4 1.5 2-1.5 4-1.5M2 20c2 0 2-1.5 4-1.5s2 1.5 4 1.5 2-1.5 4-1.5 2 1.5 4 1.5 2-1.5 4-1.5" /><path d="M8 14V5a2 2 0 014 0M14 14V5" /></>,
  gym: <path d="M6 7v10M18 7v10M3 9.5v5M21 9.5v5M6 12h12" />,
  fork: <><path d="M7 2v8a2 2 0 002 2v10M5 2v6M9 2v6" /><path d="M17 22V2c-2 2-3 5-3 8h3" /></>,
  kids: <><circle cx="12" cy="5" r="2.5" /><path d="M12 8v7M8 11h8M9 22l3-7 3 7" /></>,
  bike: <><circle cx="6" cy="16" r="4" /><circle cx="18" cy="16" r="4" /><path d="M6 16l4-8h5l3 8M10 8l2 8" /></>,
  ball: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3v18M5.6 5.6c3.5 3 3.5 9.8 0 12.8M18.4 5.6c-3.5 3-3.5 9.8 0 12.8" /></>,
  cue: <><circle cx="8" cy="15" r="3.5" /><circle cx="15.5" cy="15" r="3.5" /><path d="M4 4l9 7" /></>,
  steam: <><path d="M7 21c0-3 3-3 3-6s-3-3-3-6M12 21c0-3 3-3 3-6s-3-3-3-6M17 21c0-3 3-3 3-6s-3-3-3-6" /></>,
  sauna: <><path d="M3 21h18M5 21V10l7-6 7 6v11" /><path d="M9 21v-5h6v5" /></>,
  meet: <><rect x="3" y="9" width="18" height="6" rx="1.5" /><circle cx="7" cy="5.5" r="1.6" /><circle cx="12" cy="5.5" r="1.6" /><circle cx="17" cy="5.5" r="1.6" /><path d="M6 15v5M18 15v5" /></>,
  park: <><rect x="3" y="3" width="18" height="18" rx="4" /><path d="M9 17V7h4a3 3 0 010 6H9" /></>,
  shield: <><path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z" /><path d="M8.5 12l2.5 2.5 4.5-5" /></>,
  hosp: <><rect x="3" y="3" width="18" height="18" rx="4" /><path d="M12 7v10M7 12h10" /></>,
  bag: <><path d="M5 8h14l-1 13H6z" /><path d="M9 8a3 3 0 016 0" /></>,
  car: <><path d="M4 16v-4l2-5h12l2 5v4z" /><circle cx="7.5" cy="16.5" r="1.8" /><circle cx="16.5" cy="16.5" r="1.8" /></>,
  store: <><path d="M3 9l2-5h14l2 5" /><path d="M4 9v11h16V9" /><path d="M3 9h18" /></>,
  bus: <><rect x="4" y="3" width="16" height="15" rx="3" /><path d="M4 11h16M8 21v-3M16 21v-3" /></>,
  metro: <><rect x="5" y="3" width="14" height="14" rx="4" /><path d="M5 10h14M8 21l2-4M16 21l-2-4" /><circle cx="9" cy="13.5" r="1" /><circle cx="15" cy="13.5" r="1" /></>,
  van: <><path d="M2 16V7h12l4 4h4v5z" /><circle cx="7" cy="17" r="2" /><circle cx="17" cy="17" r="2" /></>,
  phone: <path d="M5 3h4l2 5-2.5 1.5a11 11 0 006 6L16 13l5 2v4a2 2 0 01-2 2A16 16 0 013 5a2 2 0 012-2z" />,
  sun: <><circle cx="12" cy="12" r="4.5" /><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" /></>,
  pin: <><path d="M12 22s7-7 7-12a7 7 0 00-14 0c0 5 7 12 7 12z" /><circle cx="12" cy="10" r="2.5" /></>,
};
const Icon: React.FC<{ n: string; size?: number; color?: string; sw?: number }> = ({ n, size = 44, color = C.white, sw = 2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
    {ICONS[n]}
  </svg>
);

/* ------------------------------------------------------------ 3D media */
/** Photo plane inside a 3D camera — drone-style orbit/truck/tilt over time */
const Photo3D: React.FC<{
  src: string; t0?: number; len?: number; ry?: [number, number]; rx?: [number, number]; x?: [number, number]; y?: [number, number];
  z?: [number, number]; pos?: string; view?: boolean; dim?: number; wide?: [number, number];
}> = ({ src, t0 = 0, len = 6, ry = [-6, 6], rx = [3, -2], x = [0, 0], y = [0, 0], z = [1.32, 1.42], pos = "50% 50%", view, dim = 0, wide }) => {
  const t = useT();
  const p = pr(t, t0, t0 + len, Easing.inOut(Easing.sin));
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: C.ink, perspective: 1300 }}>
      <AbsoluteFill
        style={{
          transformStyle: "preserve-3d",
          transform: `translate(${wide ? 0 : interpolate(p, [0, 1], x)}px, ${interpolate(p, [0, 1], y)}px) rotateY(${interpolate(p, [0, 1], ry)}deg) rotateX(${interpolate(p, [0, 1], rx)}deg) scale(${interpolate(p, [0, 1], z)})`,
        }}
      >
        <Img src={src} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: wide ? `${interpolate(p, [0, 1], wide)}% 50%` : pos, filter: view ? `contrast(1.14) saturate(1.35) brightness(${1.05 - dim})` : `contrast(1.08) saturate(1.12) brightness(${1.04 - dim})` }} />
        {view && <ViewGrade />}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** makes balcony/aerial views more attractive: golden-hour sky, sun glow and sweeping light rays */
const ViewGrade: React.FC = () => {
  const t = useT();
  return (
    <>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(255,150,60,.55) 0%, rgba(255,190,110,.28) 28%, rgba(255,200,120,0) 52%)", mixBlendMode: "soft-light" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(56,120,220,.35) 0%, rgba(56,120,220,0) 30%)", mixBlendMode: "multiply" }} />
      <AbsoluteFill style={{ background: `radial-gradient(circle at ${72 + 4 * Math.sin(t * 0.6)}% 30%, rgba(255,210,140,.75) 0%, rgba(255,170,80,.25) 16%, rgba(255,170,80,0) 38%)`, mixBlendMode: "screen" }} />
      <AbsoluteFill style={{ background: `repeating-conic-gradient(from ${200 + t * 4}deg at 72% 30%, rgba(255,220,160,.10) 0deg 4deg, rgba(255,220,160,0) 4deg 12deg)`, mixBlendMode: "screen", maskImage: "radial-gradient(circle at 72% 30%, black 0%, transparent 60%)", WebkitMaskImage: "radial-gradient(circle at 72% 30%, black 0%, transparent 60%)" }} />
    </>
  );
};

/** fast in-scene drone cuts (lateral truck) */
const Shots: React.FC<{ cuts: number[]; children: React.ReactNode[]; vertical?: boolean }> = ({ cuts, children, vertical }) => {
  const t = useT();
  return (
    <AbsoluteFill style={{ zIndex: 0, perspective: 1500 }}>
      {children.map((c, i) => {
        const a = i === 0 ? -99 : cuts[i - 1];
        const b = i < cuts.length ? cuts[i] : 999;
        if (t < a - 0.01 || t > b + 0.5) return null;
        const pin = i === 0 ? 1 : pr(t, a, a + 0.5, inOut);
        const pout = i < cuts.length ? pr(t, b, b + 0.5, inOut) : 0;
        const tf = vertical
          ? `translateY(${(1 - pin) * -H + pout * H}px) rotateX(${(1 - pin) * 22 - pout * 22}deg)`
          : `translateX(${(1 - pin) * W - pout * W}px) rotateY(${(1 - pin) * -30 + pout * 30}deg)`;
        const blur = Math.sin(Math.PI * pin) * (i === 0 ? 0 : 10) + Math.sin(Math.PI * pout) * 10;
        return (
          <AbsoluteFill key={i} style={{ zIndex: i, transform: tf, filter: blur > 0.3 ? `blur(${blur}px)` : undefined }}>
            {c}
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ 3D text */
const ext = (depth: number, col: string) => {
  const arr: string[] = [];
  for (let i = 1; i <= depth; i++) arr.push(`${i * 0.8}px ${i}px 0 ${col}`);
  arr.push(`${depth}px ${depth + 8}px 26px rgba(0,0,0,.55)`);
  return arr.join(",");
};

const Text3D: React.FC<{ at: number; children: React.ReactNode; size?: number; color?: string; side?: string; depth?: number; style?: React.CSSProperties }> = ({ at, children, size = 120, color = C.white, side = "#8A6A00", depth = 10, style }) => {
  const f = useCurrentFrame();
  const sp = spring({ frame: f - s(at), fps: FPS, config: { damping: 15, stiffness: 120, mass: 0.8 } });
  return (
    <div style={{ perspective: 1200, ...style }}>
      <div
        style={{
          fontFamily: DISP, fontWeight: 900, fontSize: size, lineHeight: 1.02, color, letterSpacing: -1,
          textShadow: ext(depth, side), opacity: Math.min(1, sp * 1.6),
          transform: `rotateX(${(1 - sp) * 80}deg) rotateY(${(1 - sp) * -20}deg) translateZ(${(1 - sp) * -300}px)`, transformOrigin: "50% 100%",
        }}
      >
        {children}
      </div>
    </div>
  );
};

/** small 3D tile that flips in */
const Tile: React.FC<{ at: number; icon: string; big: string; small: string; accent?: string; w?: number }> = ({ at, icon, big, small, accent = C.yellow, w }) => {
  const f = useCurrentFrame();
  const sp = spring({ frame: f - s(at), fps: FPS, config: { damping: 13, stiffness: 140 } });
  return (
    <div style={{ perspective: 1100, width: w }}>
      <div
        style={{
          display: "flex", alignItems: "center", gap: 22, padding: "20px 28px", borderRadius: 28,
          background: "linear-gradient(135deg, rgba(31,41,55,.92), rgba(11,15,25,.92))", border: `2px solid ${accent}`,
          boxShadow: `0 26px 50px rgba(0,0,0,.45), 0 10px 0 ${accent === C.yellow ? "#7A5C00" : "#1E5F80"}`,
          transform: `rotateY(${(1 - sp) * 95}deg) translateZ(${(1 - sp) * 120}px)`, transformOrigin: "left center", opacity: Math.min(1, sp * 2),
        }}
      >
        <div style={{ width: 78, height: 78, borderRadius: 22, background: accent, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <Icon n={icon} size={46} color={C.ink} sw={2.3} />
        </div>
        <div>
          <div style={{ fontFamily: DISP, fontWeight: 800, fontSize: 46, color: C.white, lineHeight: 1.05 }}>{big}</div>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 32, color: C.mist }}>{small}</div>
        </div>
      </div>
    </div>
  );
};

const Kicker: React.FC<{ at: number; text: string; color?: string }> = ({ at, text, color = C.yellow }) => {
  const t = useT();
  const p = pr(t, at, at + 0.6);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16, opacity: p, transform: `translateX(${(1 - p) * -60}px)` }}>
      <div style={{ width: 16, height: 16, background: color, transform: "rotate(45deg)" }} />
      <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 36, letterSpacing: 8, color }}>{text}</span>
    </div>
  );
};

const Shade: React.FC<{ top?: number; bottom?: number; mid?: number }> = ({ top = 0.55, bottom = 0.92, mid = 46 }) => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(11,15,25,${top}) 0%, rgba(11,15,25,0) 22%, rgba(11,15,25,0) ${mid}%, rgba(11,15,25,${bottom * 0.8}) ${mid + 20}%, rgba(11,15,25,${bottom}) 100%)` }} />
);

/* ------------------------------------------------- drone transitions */
type Tr = "none" | "truck" | "truckBack" | "crane" | "craneDown" | "diag" | "fly";
const TR: Record<string, Tr> = {
  hook: "none", land: "crane", pools: "truck", social: "diag", amen: "fly", secure: "truckBack",
  home: "craneDown", near: "truck", transit: "crane", end: "fly",
};
const tf = (type: Tr, p: number, dir: "in" | "out") => {
  // p: 0→1 progress of the transition. "in" = arriving scene, "out" = leaving scene
  const q = dir === "in" ? 1 - p : p;
  const sgn = dir === "in" ? 1 : -1;
  const bank = Math.sin(Math.PI * p) * 4;
  switch (type) {
    case "truck":
      return `translateX(${sgn * q * W}px) rotateY(${-sgn * q * 32}deg) rotateZ(${bank}deg)`;
    case "truckBack":
      return `translateX(${-sgn * q * W}px) rotateY(${sgn * q * 32}deg) rotateZ(${-bank}deg)`;
    case "crane":
      return `translateY(${-sgn * q * H}px) rotateX(${-sgn * q * 28}deg)`;
    case "craneDown":
      return `translateY(${sgn * q * H}px) rotateX(${sgn * q * 28}deg)`;
    case "diag":
      return `translate(${sgn * q * W * 0.9}px, ${-sgn * q * H * 0.6}px) rotateY(${-sgn * q * 24}deg) rotateX(${-sgn * q * 16}deg) rotateZ(${bank * 1.5}deg)`;
    case "fly":
      return dir === "in" ? `translateZ(${-q * 2200}px)` : `translateZ(${q * 700}px)`;
    default:
      return "none";
  }
};

const Stage: React.FC<{ k: string; next?: string; children: React.ReactNode }> = ({ k, next, children }) => {
  const f = useCurrentFrame();
  const dur = SC[k].dur;
  const inT = TR[k];
  let transform = "none";
  let opacity = 1;
  let blur = 0;
  if (inT !== "none" && f < OVER) {
    const p = interpolate(f, [0, OVER], [0, 1], { ...cl, easing: inOut });
    transform = tf(inT, p, "in");
    blur = Math.sin(Math.PI * p) * 12 * (1 - p);
    if (inT === "fly") opacity = p;
  } else if (next && f >= dur) {
    const outT = TR[next];
    const p = interpolate(f, [dur, dur + OVER], [0, 1], { ...cl, easing: inOut });
    transform = tf(outT, p, "out");
    blur = Math.sin(Math.PI * p) * 12;
    if (outT === "fly") opacity = 1 - p;
  }
  return (
    <AbsoluteFill style={{ perspective: 1600, zIndex: 0 }}>
      <AbsoluteFill style={{ transform, opacity, filter: blur > 0.3 ? `blur(${blur}px)` : undefined, transformStyle: "preserve-3d", overflow: "hidden" }}>
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ================================================================ SCENES */

/** 1 — HOOK: lateral drone over the whole complex */
const Hook: React.FC = () => {
  const L = SC.hook.lead;
  const t = useT();
  const letters = "BATIŞEHİR".split("");
  return (
    <AbsoluteFill>
      <Photo3D src={A("b1.jpg")} len={5} ry={[-8, 8]} rx={[6, 2]} z={[1.12, 1.2]} view wide={[85, 25]} />
      <Shade top={0.5} bottom={0.95} mid={42} />
      <AbsoluteFill style={{ padding: "0 60px", justifyContent: "flex-end", paddingBottom: 320 }}>
        <Kicker at={L} text="SİTE · İSTANBUL" />
        <div style={{ display: "flex", perspective: 1000, marginTop: 14 }}>
          {letters.map((ch, i) => {
            const p = pr(t, L + 0.05 + i * 0.05, L + 0.75 + i * 0.05);
            return (
              <span key={i} style={{ fontFamily: DISP, fontWeight: 900, fontSize: 140, color: C.white, display: "inline-block", textShadow: ext(12, "#8A6A00"), opacity: p, transform: `rotateY(${(1 - p) * 90}deg) translateZ(${(1 - p) * 200}px)`, transformOrigin: "50% 50%" }}>
                {ch}
              </span>
            );
          })}
        </div>
        <Text3D at={L + 1.54} size={66} color={C.yellow} side="#5C4500" depth={6} style={{ marginTop: 18 }}>AYRICALIKLI</Text3D>
        <Text3D at={L + 1.75} size={66} color={C.white} side="#4B5563" depth={6}>SOSYAL YAŞAM</Text3D>
        <Text3D at={L + 3.26} size={66} color={C.sky} side="#1E4E6E" depth={6}>& KONFOR</Text3D>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 2 — LAND: top-down aerial tilts like a 3D map; TEM sign + 10.000 m² */
const Land: React.FC = () => {
  const t = useT();
  const L = SC.land.lead;
  const tilt = interpolate(t, [0, 6], [38, 8], { ...cl, easing: Easing.inOut(Easing.sin) });
  const v = Math.round(10000 * pr(t, L + 2.62, L + 3.6, Easing.out(Easing.cubic)));
  const sign = spring({ frame: useCurrentFrame() - s(L), fps: FPS, config: { damping: 12, stiffness: 120 } });
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <AbsoluteFill style={{ perspective: 1100 }}>
        <AbsoluteFill style={{ transform: `rotateX(${tilt}deg) scale(${1.55 - tilt / 200}) translateY(-60px)`, transformOrigin: "50% 60%" }}>
          <Photo3D src={A("b2.jpg")} len={6} ry={[0, 0]} rx={[0, 0]} z={[1.1, 1.18]} view wide={[15, 65]} />
        </AbsoluteFill>
      </AbsoluteFill>
      <Shade top={0.45} bottom={0.95} mid={40} />
      {/* highway sign in 3D */}
      <div style={{ position: "absolute", left: 60, top: 300, perspective: 900 }}>
        <div style={{ transform: `rotateY(${(1 - sign) * -100}deg)`, transformOrigin: "left center", opacity: Math.min(1, sign * 2), background: "#0B6E3A", border: `6px solid ${C.white}`, borderRadius: 22, padding: "20px 30px", boxShadow: "14px 18px 0 #063D20, 0 30px 60px rgba(0,0,0,.5)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div style={{ background: "#F59E0B", borderRadius: 10, padding: "4px 16px", fontFamily: DISP, fontWeight: 900, fontSize: 52, color: C.ink }}>TEM</div>
            <Icon n="road" size={60} color={C.white} sw={2.4} />
          </div>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 44, color: C.white, marginTop: 10 }}>Otoyoldan doğrudan giriş</div>
        </div>
      </div>
      <AbsoluteFill style={{ padding: "0 60px", justifyContent: "flex-end", paddingBottom: 300 }}>
        <Text3D at={L + 2.55} size={190} color={C.yellow} side="#6B5200" depth={14}>{v.toLocaleString("tr-TR")}</Text3D>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <Text3D at={L + 2.7} size={84} color={C.white} side="#4B5563" depth={6}>m²</Text3D>
          <div style={{ marginLeft: 8 }}>
            <Text3D at={L + 3.71} size={44} color={C.white} side="#374151" depth={3}>Peyzaj & Sosyal</Text3D>
            <Text3D at={L + 3.85} size={44} color={C.sky} side="#1E4E6E" depth={3}>Yaşam Alanı</Text3D>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 3 — POOLS & FITNESS: balcony view down to the pools (graded), 3D tiles */
const Pools: React.FC = () => {
  const L = SC.pools.lead;
  return (
    <AbsoluteFill>
      <Photo3D src={A("b6.jpg")} len={5.5} ry={[8, -8]} rx={[10, -4]} y={[-60, 40]} z={[1.3, 1.45]} view />
      <Shade top={0.4} bottom={0.95} mid={36} />
      <AbsoluteFill style={{ padding: "0 60px", justifyContent: "flex-end", paddingBottom: 290, gap: 20 }}>
        <Kicker at={L} text="HAVUZ & SPOR" color={C.sky} />
        <Tile at={L + 0.05} icon="pool" big="Açık Havuz" small="Açık yüzme havuzu" accent={C.sky} />
        <Tile at={L + 1.13} icon="pool" big="3 Kapalı Havuz" small="Kapalı yüzme havuzu" accent={C.sky} />
        <Tile at={L + 3.0} icon="gym" big="3 Fitness Salonu" small="Tam donanımlı" />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 4 — SOCIAL: garden render → walking paths (lateral drone cut) */
const Social: React.FC = () => {
  const L = SC.social.lead;
  return (
    <AbsoluteFill>
      <Shots cuts={[L + 3.35]}>
        <Photo3D src={A("b3.jpg")} len={4} ry={[-10, 8]} z={[1.12, 1.2]} view wide={[80, 30]} />
        <Photo3D src={A("b8.jpg")} t0={L + 3.3} len={3} ry={[-6, 6]} rx={[8, 0]} z={[1.3, 1.4]} view />
      </Shots>
      <Shade top={0.45} bottom={0.95} mid={38} />
      <AbsoluteFill style={{ padding: "0 60px", justifyContent: "flex-end", paddingBottom: 290, gap: 20 }}>
        <Kicker at={L} text="SİTE İÇİ YAŞAM" />
        <Tile at={L + 0.05} icon="fork" big="3 Restoran" small="Site içerisinde" />
        <Tile at={L + 1.89} icon="kids" big="4 Çocuk Parkı" small="Oyun alanları" accent={C.sky} />
        <Tile at={L + 3.43} icon="bike" big="Yürüyüş & Bisiklet" small="Özel yollar" />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 5 — AMENITIES: a 3D rotating cube (5 faces → we use a prism carousel) */
const Amen: React.FC = () => {
  const t = useT();
  const L = SC.amen.lead;
  const items: [string, string, number][] = [
    ["ball", "Basketbol Sahası", 0],
    ["cue", "Bilardo Salonu", 1.38],
    ["steam", "Buhar Odası", 2.51],
    ["sauna", "Sauna", 3.51],
    ["meet", "Toplantı Salonu", 4.27],
  ];
  const N = items.length;
  let idx = 0;
  items.forEach(([, , at], i) => { if (t >= L + at) idx = i; });
  // smooth rotation towards current face
  let rot = 0;
  items.forEach(([, , at], i) => { if (i > 0) rot += pr(t, L + at - 0.1, L + at + 0.45, inOut); });
  const ang = (rot * 360) / N;
  const R = 520;
  const intro = pr(t, 0.2, 1.1);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 40%, ${C.graphite}, ${C.ink} 70%)` }}>
      <AbsoluteFill style={{ opacity: 0.35 }}>
        <Photo3D src={A("b2.jpg")} len={6} z={[1.2, 1.3]} dim={0.3} wide={[60, 40]} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "rgba(11,15,25,.55)" }} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}>
        <Kicker at={0.2} text="SOSYAL DONATILAR" />
      </AbsoluteFill>
      <AbsoluteFill style={{ perspective: 1800, alignItems: "center", justifyContent: "center" }}>
        <div style={{ width: 640, height: 640, position: "relative", transformStyle: "preserve-3d", transform: `translateZ(${-R}px) rotateX(-8deg) rotateY(${-ang + (1 - intro) * 120}deg)` }}>
          {items.map(([ic, label], i) => {
            const a = (i * 360) / N;
            const active = i === idx;
            return (
              <div key={label} style={{ position: "absolute", inset: 0, transform: `rotateY(${a}deg) translateZ(${R}px)`, borderRadius: 50, background: active ? `linear-gradient(160deg, ${C.yellow}, ${C.amber})` : "linear-gradient(160deg, #374151, #111827)", border: `4px solid ${active ? C.white : "rgba(255,255,255,.18)"}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 30, boxShadow: active ? "0 0 90px rgba(255,194,14,.45)" : "none", backfaceVisibility: "hidden" }}>
                <Icon n={ic} size={230} color={active ? C.ink : C.yellow} sw={1.6} />
                <div style={{ fontFamily: DISP, fontWeight: 800, fontSize: 52, color: active ? C.ink : C.white, textAlign: "center", padding: "0 30px" }}>{label}</div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
      {/* index dots */}
      <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 300 }}>
        <div style={{ display: "flex", gap: 16 }}>
          {items.map((_, i) => <div key={i} style={{ width: i === idx ? 60 : 18, height: 18, borderRadius: 9, background: i <= idx ? C.yellow : "rgba(255,255,255,.25)" }} />)}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 6 — SECURITY & PARKING */
const Secure: React.FC = () => {
  const t = useT();
  const L = SC.secure.lead;
  const ring = pr(t, L + 1.74, L + 2.6, Easing.out(Easing.cubic));
  return (
    <AbsoluteFill>
      <Photo3D src={A("b1.jpg")} len={5} ry={[10, -6]} rx={[8, 2]} z={[1.15, 1.22]} dim={0.15} view wide={[100, 70]} />
      <Shade top={0.45} bottom={0.96} mid={34} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 430, perspective: 1200 }}>
        <div style={{ position: "relative", width: 380, height: 380, transform: `rotateY(${(1 - ring) * 180 + Math.sin(t * 1.4) * 10}deg)`, opacity: ring, transformStyle: "preserve-3d" }}>
          <svg width={380} height={380} style={{ position: "absolute", inset: 0 }}>
            <circle cx={190} cy={190} r={170} fill="rgba(11,15,25,.7)" stroke={C.yellow} strokeWidth={10} strokeDasharray={`${ring * 1068} 1068`} transform="rotate(-90 190 190)" />
          </svg>
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
            <Icon n="shield" size={160} color={C.yellow} sw={1.8} />
            <div style={{ fontFamily: DISP, fontWeight: 900, fontSize: 64, color: C.white, marginTop: 6 }}>7/24</div>
          </AbsoluteFill>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ padding: "0 60px", justifyContent: "flex-end", paddingBottom: 290, gap: 20 }}>
        <Tile at={L} icon="park" big="Açık & Kapalı" small="Otopark" accent={C.sky} />
        <Text3D at={L + 1.74} size={76} color={C.white} side="#4B5563" depth={6}>PROFESYONEL</Text3D>
        <Text3D at={L + 1.95} size={76} color={C.yellow} side="#6B5200" depth={6}>GÜVENLİK</Text3D>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 7 — HOME: 3D photo wall flown past laterally, then into the city view */
const Home: React.FC = () => {
  const t = useT();
  const L = SC.home.lead;
  const cards = ["b9.jpg", "b13.jpg", "b5.jpg", "b4.jpg", "b12.jpg", "b11.jpg"];
  const camX = interpolate(t, [0, L + 2.45], [0, 2300], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const into = pr(t, L + 2.2, L + 2.9, inOut);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${C.graphite}, ${C.ink})` }}>
      {/* photo wall in 3D space */}
      <AbsoluteFill style={{ perspective: 1400, opacity: 1 - into }}>
        <div style={{ position: "absolute", left: 0, top: 560, transformStyle: "preserve-3d", transform: `rotateY(-24deg) translateX(${220 - camX}px) translateZ(-120px)` }}>
          {cards.map((c, i) => (
            <div key={c} style={{ position: "absolute", left: i * 470, top: i % 2 ? 40 : -40, width: 430, height: 600, borderRadius: 30, overflow: "hidden", border: `5px solid ${C.white}`, boxShadow: "0 40px 70px rgba(0,0,0,.55)", transform: `translateZ(${(i % 3) * 60}px) rotateY(${Math.sin(t * 1.2 + i) * 4}deg)` }}>
              <Img src={A(c)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "contrast(1.08) saturate(1.1) brightness(1.05)" }} />
            </div>
          ))}
        </div>
      </AbsoluteFill>
      {/* fly into the view */}
      <AbsoluteFill style={{ opacity: into, transform: `scale(${1.6 - 0.6 * into})` }}>
        <Photo3D src={A("b8.jpg")} t0={L + 2.2} len={3} ry={[-8, 4]} rx={[6, 0]} z={[1.3, 1.42]} view />
      </AbsoluteFill>
      <Shade top={0.45} bottom={0.9} mid={46} />
      <AbsoluteFill style={{ padding: "0 60px", justifyContent: "flex-end", paddingBottom: 300 }}>
        <div style={{ position: "relative", height: 300 }}>
          <div style={{ position: "absolute", bottom: 0, opacity: 1 - into }}>
            <Kicker at={L} text="YAŞAM ALANLARI" />
            <Text3D at={L + 0.05} size={104} color={C.white} side="#4B5563" depth={8}>FERAH &</Text3D>
            <Text3D at={L + 0.3} size={104} color={C.yellow} side="#6B5200" depth={8}>AYDINLIK</Text3D>
          </div>
          <div style={{ position: "absolute", bottom: 0, opacity: into }}>
            <Kicker at={L + 2.47} text="YÜKSEKTEN" color={C.sky} />
            <Text3D at={L + 2.5} size={104} color={C.white} side="#4B5563" depth={8}>ŞEHİR</Text3D>
            <Text3D at={L + 2.7} size={104} color={C.sky} side="#1E4E6E" depth={8}>MANZARASI</Text3D>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 8 — NEARBY: tilted 3D map board with pins rising */
const Near: React.FC = () => {
  const t = useT();
  const L = SC.near.lead;
  const pins: [string, string, number, number, number][] = [
    ["hosp", "Medipol Mega", 230, 330, 0],
    ["store", "İSTOÇ", 760, 250, 1.98],
    ["car", "Oto Center", 300, 760, 2.86],
    ["bag", "Mall of İstanbul", 720, 700, 3.83],
  ];
  const tilt = interpolate(t, [0, 6.5], [58, 48], cl);
  const spin = interpolate(t, [0, 6.5], [-14, 10], cl);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 30%, #273449, ${C.ink} 75%)` }}>
      <AbsoluteFill style={{ perspective: 1200, alignItems: "center", paddingTop: 520 }}>
        <div style={{ position: "relative", width: 1000, height: 1000, transformStyle: "preserve-3d", transform: `rotateX(${tilt}deg) rotateZ(${spin}deg)` }}>
          {/* map board */}
          <div style={{ position: "absolute", inset: 0, borderRadius: 40, background: "#1B2433", border: `4px solid rgba(255,255,255,.15)`, overflow: "hidden", boxShadow: "0 60px 120px rgba(0,0,0,.6)" }}>
            <svg width={1000} height={1000}>
              {Array.from({ length: 11 }).map((_, i) => <line key={`a${i}`} x1={i * 100} y1={0} x2={i * 100} y2={1000} stroke="rgba(255,255,255,.06)" strokeWidth={2} />)}
              {Array.from({ length: 11 }).map((_, i) => <line key={`b${i}`} x1={0} y1={i * 100} x2={1000} y2={i * 100} stroke="rgba(255,255,255,.06)" strokeWidth={2} />)}
              <path d="M-20 520 C 250 480, 520 560, 1020 470" stroke={C.amber} strokeWidth={34} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - pr(t, 0.1, 1.2, inOut)} />
              <path d="M-20 520 C 250 480, 520 560, 1020 470" stroke={C.ink} strokeWidth={4} fill="none" strokeDasharray="24 24" />
              <text x={70} y={480} fill={C.amber} fontFamily={DISP} fontWeight={900} fontSize={46}>TEM</text>
            </svg>
            {/* home marker */}
            <div style={{ position: "absolute", left: 470, top: 470, width: 64, height: 64, borderRadius: 999, background: C.yellow, border: `8px solid ${C.white}`, boxShadow: `0 0 0 ${18 + 12 * Math.sin(t * 5)}px rgba(255,194,14,.3)` }} />
          </div>
          {/* pins standing up in 3D */}
          {pins.map(([ic, label, x, y, at]) => {
            const p = pr(t, L + at, L + at + 0.55, Easing.out(Easing.back(1.8)));
            return (
              <div key={label} style={{ position: "absolute", left: x - 140, top: y - 300, width: 280, height: 300, transformOrigin: "50% 100%", transform: `rotateX(-${tilt}deg) translateZ(2px) scale(${p})`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end" }}>
                <div style={{ padding: "12px 22px", borderRadius: 18, background: C.white, fontFamily: SANS, fontWeight: 800, fontSize: 38, color: C.ink, whiteSpace: "nowrap", boxShadow: "0 10px 0 #94A3B8" }}>{label}</div>
                <div style={{ width: 100, height: 100, marginTop: 12, borderRadius: "50% 50% 50% 0", transform: "rotate(-45deg)", background: C.yellow, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 12px 24px rgba(0,0,0,.5)" }}>
                  <div style={{ transform: "rotate(45deg)" }}><Icon n={ic} size={50} color={C.ink} sw={2.3} /></div>
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ padding: "0 60px", paddingTop: 290 }}>
        <Kicker at={0.2} text="STRATEJİK KONUM" />
        <Text3D at={0.35} size={92} color={C.white} side="#4B5563" depth={7}>HER ŞEYE</Text3D>
        <Text3D at={0.55} size={92} color={C.yellow} side="#6B5200" depth={7}>YAKIN</Text3D>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 9 — TRANSIT: bus line, metro line diagram drawn in 3D, free shuttle */
const Transit: React.FC = () => {
  const t = useT();
  const L = SC.transit.lead;
  const line = pr(t, L + 1.8, L + 3.6, inOut);
  const van = pr(t, L + 4.42, L + 6.2, Easing.inOut(Easing.sin));
  return (
    <AbsoluteFill>
      <Photo3D src={A("b2.jpg")} len={7} ry={[-6, 6]} rx={[14, 6]} z={[1.2, 1.28]} dim={0.35} wide={[85, 45]} />
      <AbsoluteFill style={{ background: "rgba(11,15,25,.62)" }} />
      <AbsoluteFill style={{ padding: "0 60px", paddingTop: 290 }}>
        <Kicker at={0.2} text="ULAŞIM AVANTAJI" color={C.sky} />
      </AbsoluteFill>
      {/* 3D metro diagram */}
      <AbsoluteFill style={{ perspective: 1300 }}>
        <div style={{ position: "absolute", left: 60, top: 520, width: 960, height: 520, transform: `rotateX(28deg) rotateY(${-12 + Math.sin(t * 0.8) * 4}deg)`, transformStyle: "preserve-3d" }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: 36, background: "rgba(31,41,55,.85)", border: "3px solid rgba(255,255,255,.15)", boxShadow: "0 50px 90px rgba(0,0,0,.55)" }} />
          <svg width={960} height={520} style={{ position: "absolute", inset: 0 }}>
            <path d="M80 330 L 880 330" stroke="rgba(255,255,255,.15)" strokeWidth={26} strokeLinecap="round" />
            <path d="M80 330 L 880 330" stroke="#E11D48" strokeWidth={26} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - line} />
            {[80, 280, 480, 680, 880].map((x, i) => (
              <circle key={x} cx={x} cy={330} r={i === 0 || i === 4 ? 30 : 18} fill={C.white} stroke="#E11D48" strokeWidth={8} opacity={line * 5 * 160 >= x - 80 ? 1 : 0.2} />
            ))}
            <text x={80} y={410} fill={C.white} fontFamily={SANS} fontWeight={800} fontSize={36} textAnchor="middle" opacity={line}>Göztepe</text>
            <text x={880} y={410} fill={C.white} fontFamily={SANS} fontWeight={800} fontSize={36} textAnchor="middle" opacity={line}>Mahmutbey</text>
          </svg>
          {/* free shuttle van driving */}
          <div style={{ position: "absolute", left: 60 + van * 700, top: 120, opacity: van > 0 ? 1 : 0, display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 110, height: 110, borderRadius: 28, background: C.yellow, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 14px 0 #7A5C00" }}>
              <Icon n="van" size={70} color={C.ink} sw={2.2} />
            </div>
          </div>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ padding: "0 60px", justifyContent: "flex-end", paddingBottom: 290, gap: 18 }}>
        <Tile at={L} icon="bus" big="Batışehir Otobüs Hattı" small="Toplu taşıma" accent={C.sky} />
        <Tile at={L + 1.79} icon="metro" big="Göztepe – Mahmutbey" small="Metro bağlantısı" accent="#FB7185" />
        <Tile at={L + 4.42} icon="van" big="Ücretsiz Servis" small="Metroya gidiş-dönüş" />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 10 — END CARD */
const End: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const L = SC.end.lead;
  const words: [string, number, string][] = [["KONFOR", 0, C.white], ["SOSYAL YAŞAM", 0.75, C.yellow], ["ULAŞIM", 1.9, C.sky]];
  const card = spring({ frame: f - s(L + 3.3), fps: FPS, config: { damping: 14, stiffness: 90 } });
  const pulse = 1 + 0.03 * Math.max(0, Math.sin((t - 5) * Math.PI * 1.9));
  const sweep = ((t - 5) % 2.2) / 2.2;
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <AbsoluteFill style={{ opacity: 0.55 }}>
        <Photo3D src={A("b1.jpg")} len={10} ry={[-8, 8]} z={[1.15, 1.22]} view dim={0.2} wide={[70, 30]} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(11,15,25,.55), rgba(11,15,25,.9) 60%)" }} />
      {/* words stack — flips away as the card arrives */}
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: 1 - card, transform: `translateY(${-card * 200}px)` }}>
        {words.map(([w, at, col]) => (
          <Text3D key={w} at={L + at} size={110} color={col} side="#374151" depth={9} style={{ textAlign: "center" }}>{w}</Text3D>
        ))}
        <Text3D at={L + 2.4} size={60} color={C.white} side="#374151" depth={4} style={{ marginTop: 14 }}>BİR ARADA</Text3D>
      </AbsoluteFill>
      {/* 3D contact card */}
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", perspective: 1400 }}>
        <div style={{ width: 900, padding: "70px 50px", borderRadius: 50, background: "linear-gradient(160deg, rgba(31,41,55,.95), rgba(11,15,25,.95))", border: `3px solid ${C.yellow}`, boxShadow: `0 24px 0 #6B5200, 0 60px 120px rgba(0,0,0,.6)`, display: "flex", flexDirection: "column", alignItems: "center", opacity: card, transform: `rotateY(${(1 - card) * -90 + Math.sin(t * 1.1) * 4}deg) rotateX(${Math.cos(t * 0.9) * 3}deg)` }}>
          <Img src={B("r/logo_light.png")} style={{ width: 520 }} />
          <div style={{ fontFamily: DISP, fontWeight: 800, fontSize: 56, color: C.white, marginTop: 40, textAlign: "center" }}>DETAYLI BİLGİ</div>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 40, color: C.mist, marginTop: 6 }}>Batışehir Sitesi · İstanbul</div>
          <div style={{ marginTop: 44, position: "relative", overflow: "hidden", borderRadius: 999, background: C.yellow, padding: "26px 50px", display: "flex", alignItems: "center", gap: 20, transform: `scale(${pulse})`, boxShadow: "0 12px 0 #7A5C00" }}>
            <Icon n="phone" size={56} color={C.ink} sw={2.4} />
            <span style={{ fontFamily: DISP, fontWeight: 800, fontSize: 44, color: C.ink, whiteSpace: "nowrap" }}>{PHONE}</span>
            {t > 5 && <div style={{ position: "absolute", top: 0, bottom: 0, width: 140, left: `${-20 + sweep * 140}%`, background: "linear-gradient(90deg, transparent, rgba(255,255,255,.75), transparent)", transform: "skewX(-20deg)" }} />}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ===================================================== persistent chrome */
const Chrome: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const endAt = SC.end.from + s(SC.end.lead + 3.3);
  if (f >= endAt) return null;
  const intro = pr(t, 0.3, 1.1);
  const prog = f / endAt;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 44, top: 48, padding: "14px 22px", borderRadius: 22, background: "rgba(11,15,25,.62)", backdropFilter: "blur(10px)", opacity: intro }}>
        <Img src={B("r/logo_light.png")} style={{ width: 170, display: "block" }} />
      </div>
      <div style={{ position: "absolute", right: 48, top: 64, display: "flex", alignItems: "center", gap: 10, padding: "10px 22px", borderRadius: 999, background: "rgba(11,15,25,.62)", border: `2px solid ${C.yellow}`, opacity: intro }}>
        <Icon n="pin" size={30} color={C.yellow} sw={2.4} />
        <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, letterSpacing: 4, color: C.white }}>BATIŞEHİR</span>
      </div>
      <div style={{ position: "absolute", left: 60, bottom: 108, fontFamily: SANS, fontWeight: 800, fontSize: 34, letterSpacing: 3, color: C.white, opacity: intro, textShadow: "0 2px 10px rgba(0,0,0,.6)" }}>{PHONE}</div>
      <div style={{ position: "absolute", left: 60, right: 60, bottom: 70, height: 8, borderRadius: 8, background: "rgba(255,255,255,.18)", opacity: intro }}>
        <div style={{ width: `${prog * 100}%`, height: "100%", borderRadius: 8, background: `linear-gradient(90deg, ${C.amber}, ${C.yellow})` }} />
      </div>
    </AbsoluteFill>
  );
};

/* ================================================================= ROOT */
const SCENES: Record<string, React.FC> = { hook: Hook, land: Land, pools: Pools, social: Social, amen: Amen, secure: Secure, home: Home, near: Near, transit: Transit, end: End };

export const Batisehir: React.FC = () => {
  const total = BATISEHIR_TOTAL;
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      {LINES.map(([k], i) => {
        const S = SCENES[k];
        const sc = SC[k];
        const next = LINES[i + 1]?.[0];
        return (
          <Sequence key={k} from={sc.from} durationInFrames={sc.dur + (next ? OVER : 0)} name={k}>
            <Stage k={k} next={next}>
              <S />
            </Stage>
          </Sequence>
        );
      })}
      <Chrome />
      {LINES.map(([k]) => (
        <Sequence key={`a-${k}`} from={SC[k].from + s(SC[k].lead)} name={`vo-${k}`}>
          <Audio src={B(`vo/${SC[k].file}.mp3`)} />
        </Sequence>
      ))}
      <Audio src={B("music.mp3")} volume={(f) => interpolate(f, [0, 20, total - 60, total - 5], [0, 0.17, 0.17, 0], cl)} />
    </AbsoluteFill>
  );
};
