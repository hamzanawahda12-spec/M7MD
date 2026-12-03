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
import { loadFont as loadArchivo } from "@remotion/google-fonts/Archivo";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";

const { fontFamily: DISP } = loadArchivo("normal", { weights: ["700", "800", "900"], subsets: ["latin", "latin-ext"] });
const { fontFamily: SANS } = loadInter("normal", { weights: ["500", "600", "700", "800"], subsets: ["latin", "latin-ext"] });

const FPS = 30;
const W = 1080;
const H = 1920;
const s = (x: number) => Math.round(x * FPS);
const A = (n: string) => staticFile(`tarla/a/${n}`);
const T = (n: string) => staticFile(`tarla/${n}`);

/* ------------------------------------------------------------------ tokens */
const C = {
  deep: "#16241A",
  forest: "#2D6A4F",
  leaf: "#74C69D",
  wheat: "#E9C46A",
  soil: "#8B5A2B",
  clay: "#B7703C",
  cream: "#FAF6EE",
  ink: "#1A1A1A",
  white: "#FFFFFF",
  mute: "#C9D2C5",
};
const PHONE = "+90 534 878 42 22";

/* parcel corners in sat.jpg pixel space (1414×550) */
const PARCEL: [number, number][] = [[801, 239], [1012, 301], [919, 539], [729, 483]];
const SAT_W = 1414;
const SAT_H = 550;

/* -------------------------------------------- timeline from measured VO */
type Scene = { k: string; lead: number; speech: number; file: string; extra?: number };
const SCENES_DEF: Scene[] = [
  { k: "hook", lead: 0.5, speech: 5.5, file: "l1", extra: 0.3 },
  { k: "tapu", lead: 0.3, speech: 4.3, file: "l2", extra: 0.4 },
  { k: "shape", lead: 0.3, speech: 3.3, file: "l3", extra: 0.5 },
  { k: "roads", lead: 0.3, speech: 5.45, file: "l4", extra: 0.5 },
  { k: "loc", lead: 0.3, speech: 6.5, file: "l5", extra: 0.5 },
  { k: "invest", lead: 0.3, speech: 3.7, file: "l6", extra: 2.4 },
  { k: "end", lead: 0.4, speech: 4.83, file: "l7", extra: 3.0 },
];
const TAIL = 0.2;
const OVER = 16;
const SC: Record<string, { from: number; dur: number; lead: number }> = {};
let acc = 0;
for (const d of SCENES_DEF) {
  const len = d.lead + d.speech + TAIL + (d.extra ?? 0);
  SC[d.k] = { from: s(acc), dur: s(len), lead: d.lead };
  acc += len;
}
export const TARLA_TOTAL = s(acc);

const ease = Easing.bezier(0.16, 1, 0.3, 1);
const inOut = Easing.bezier(0.65, 0, 0.35, 1);
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const pr = (t: number, a: number, b: number, e = ease) => interpolate(t, [a, b], [0, 1], { ...cl, easing: e });
const useT = () => useCurrentFrame() / FPS;

/* ------------------------------------------------------------------ icons */
const ICONS: Record<string, React.ReactNode> = {
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  pin: <><path d="M12 22s7-7 7-12a7 7 0 00-14 0c0 5 7 12 7 12z" /><circle cx="12" cy="10" r="2.5" /></>,
  road: <><path d="M8 3L4 21M16 3l4 18" /><path d="M12 4v3M12 10v3M12 16v3" /></>,
  home: <><path d="M3 11l9-7 9 7" /><path d="M5 10v10h14V10" /></>,
  doc: <><path d="M6 2h9l4 4v16H6z" /><path d="M15 2v4h4M9 12h7M9 16h7" /></>,
  phone: <path d="M5 3h4l2 5-2.5 1.5a11 11 0 006 6L16 13l5 2v4a2 2 0 01-2 2A16 16 0 013 5a2 2 0 012-2z" />,
};
const Icon: React.FC<{ n: string; size?: number; color?: string; sw?: number }> = ({ n, size = 44, color = C.white, sw = 2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
    {ICONS[n]}
  </svg>
);

/* ------------------------------------------------------- film look */
/** subtle natural film finish: grain + vignette (keeps real footage feel) */
const Film: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 0.07, mixBlendMode: "overlay" }}>
        <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={f % 30} /></filter>
        <rect width={W} height={H} filter="url(#grain)" />
      </svg>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,.35) 100%)" }} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ media */
/** real photo with a natural camera move + gentle grade (no AI imagery) */
const Photo: React.FC<{ src: string; t0?: number; len?: number; z?: [number, number]; ox?: [number, number]; oy?: number; ry?: [number, number]; dim?: number }> = ({
  src, t0 = 0, len = 6, z = [1.05, 1.15], ox = [50, 50], oy = 50, ry = [0, 0], dim = 0,
}) => {
  const t = useT();
  const p = pr(t, t0, t0 + len, Easing.inOut(Easing.sin));
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: C.deep, perspective: 1600 }}>
      <AbsoluteFill style={{ transform: `rotateY(${interpolate(p, [0, 1], ry)}deg) scale(${interpolate(p, [0, 1], z)})` }}>
        <Img
          src={src}
          style={{
            width: "100%", height: "100%", objectFit: "cover",
            objectPosition: `${interpolate(p, [0, 1], ox)}% ${oy}%`,
            filter: `contrast(1.08) saturate(1.18) brightness(${1.03 - dim}) sepia(.06)`,
          }}
        />
        {/* warm sunlight grade */}
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(120,170,230,.18) 0%, rgba(255,214,150,.12) 45%, rgba(255,190,120,.10) 100%)", mixBlendMode: "soft-light" }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** satellite plane with parcel outline — reusable 3D map */
const SatMap: React.FC<{
  scale: number; tiltX: number; rotZ: number; draw: number; fill?: number; lift?: number; label?: number; children?: React.ReactNode; cx?: number; cy?: number;
}> = ({ scale, tiltX, rotZ, draw, fill = 0.35, lift = 0, label = 0, children, cx = 870, cy = 390 }) => {
  const poly = PARCEL.map((p) => p.join(",")).join(" ");
  return (
    <AbsoluteFill style={{ perspective: 1500, overflow: "hidden", background: "#C8B58A" }}>
      <div
        style={{
          position: "absolute", left: W / 2 - cx, top: H / 2 - cy - 80, width: SAT_W, height: SAT_H,
          transformOrigin: `${cx}px ${cy}px`, transformStyle: "preserve-3d",
          transform: `rotateX(${tiltX}deg) rotateZ(${rotZ}deg) scale(${scale})`,
        }}
      >
        <Img src={A("sat.jpg")} style={{ position: "absolute", inset: 0, width: SAT_W, height: SAT_H, filter: "contrast(1.08) saturate(1.15)" }} />
        {/* soft fade at plane edges */}
        <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 0 120px 40px rgba(22,36,26,.55)" }} />
        {/* ground outline */}
        <svg width={SAT_W} height={SAT_H} style={{ position: "absolute", inset: 0 }}>
          <polygon points={poly} fill={`rgba(233,196,106,${fill * draw})`} stroke={C.wheat} strokeWidth={5} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
        </svg>
        {/* lifted 3D slab */}
        {lift > 0 && (
          <svg width={SAT_W} height={SAT_H} style={{ position: "absolute", inset: 0, transform: `translateZ(${lift}px)` }}>
            <polygon points={poly} fill="rgba(45,106,79,.55)" stroke={C.white} strokeWidth={4} strokeLinejoin="round" />
          </svg>
        )}
        {label > 0 && (
          <div style={{ position: "absolute", left: 870 - 120, top: 390 - 40, width: 240, textAlign: "center", transform: `translateZ(${lift + 2}px)`, opacity: label }}>
            <span style={{ display: "inline-block", padding: "6px 16px", borderRadius: 10, background: C.ink, fontFamily: DISP, fontWeight: 900, fontSize: 34, color: C.wheat }}>39 / 108</span>
          </div>
        )}
        {children}
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ text bits */
const ext = (depth: number, col: string) => {
  const arr: string[] = [];
  for (let i = 1; i <= depth; i++) arr.push(`${i * 0.6}px ${i}px 0 ${col}`);
  arr.push(`${depth}px ${depth + 10}px 26px rgba(0,0,0,.5)`);
  return arr.join(",");
};

const Title3D: React.FC<{ at: number; children: React.ReactNode; size?: number; color?: string; side?: string; depth?: number; style?: React.CSSProperties }> = ({ at, children, size = 110, color = C.white, side = "#0E1A12", depth = 8, style }) => {
  const f = useCurrentFrame();
  const sp = spring({ frame: f - s(at), fps: FPS, config: { damping: 16, stiffness: 120, mass: 0.8 } });
  return (
    <div style={{ perspective: 1100, ...style }}>
      <div style={{ fontFamily: DISP, fontWeight: 900, fontSize: size, lineHeight: 1.0, letterSpacing: -1, color, textShadow: ext(depth, side), opacity: Math.min(1, sp * 1.6), transform: `rotateX(${(1 - sp) * 70}deg)`, transformOrigin: "50% 100%", whiteSpace: "nowrap" }}>
        {children}
      </div>
    </div>
  );
};

const Kicker: React.FC<{ at: number; text: string; color?: string }> = ({ at, text, color = C.wheat }) => {
  const t = useT();
  const p = pr(t, at, at + 0.6);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14, opacity: p }}>
      <div style={{ width: 60 * p, height: 4, background: color, borderRadius: 2 }} />
      <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 32, letterSpacing: 7, color }}>{text}</span>
    </div>
  );
};

const Shade: React.FC<{ top?: number; bottom?: number; mid?: number }> = ({ top = 0.45, bottom = 0.92, mid = 46 }) => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(22,36,26,${top}) 0%, rgba(22,36,26,0) 20%, rgba(22,36,26,0) ${mid}%, rgba(22,36,26,${bottom * 0.8}) ${mid + 20}%, rgba(22,36,26,${bottom}) 100%)` }} />
);

const Count: React.FC<{ at: number; to: number; dur?: number }> = ({ at, to, dur = 1.2 }) => {
  const t = useT();
  return <>{Math.round(to * pr(t, at, at + dur, Easing.out(Easing.cubic))).toLocaleString("tr-TR")}</>;
};

/* ------------------------------------------------- transitions (clean, cinematic) */
type Tr = "none" | "push" | "zoom" | "rise" | "slide3d";
const TR: Record<string, Tr> = { hook: "none", tapu: "rise", shape: "zoom", roads: "slide3d", loc: "push", invest: "slide3d", end: "zoom" };
const tf = (type: Tr, p: number, dir: "in" | "out") => {
  const q = dir === "in" ? 1 - p : p;
  const g = dir === "in" ? 1 : -1;
  if (type === "push") return `translateX(${g * q * W}px)`;
  if (type === "slide3d") return `translateX(${g * q * W * 0.95}px) rotateY(${-g * q * 28}deg)`;
  if (type === "rise") return `translateY(${g * q * H * 0.9}px) rotateX(${g * q * 14}deg)`;
  if (type === "zoom") return dir === "in" ? `scale(${1 + q * 0.35})` : `scale(${1 - q * 0.12})`;
  return "none";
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
    if (inT === "zoom") opacity = p;
    blur = Math.sin(Math.PI * p) * 6 * (1 - p);
  } else if (next && f >= dur) {
    const outT = TR[next];
    const p = interpolate(f, [dur, dur + OVER], [0, 1], { ...cl, easing: inOut });
    transform = tf(outT, p, "out");
    blur = Math.sin(Math.PI * p) * 6;
  }
  return (
    <AbsoluteFill style={{ perspective: 1800 }}>
      <AbsoluteFill style={{ transform, opacity, filter: blur > 0.3 ? `blur(${blur}px)` : undefined, overflow: "hidden" }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ================================================================ SCENES */

/** 1 — HOOK: real field, 6.828 m² */
const Hook: React.FC = () => {
  const L = SC.hook.lead;
  const f = useCurrentFrame();
  const tag = spring({ frame: f - s(L + 0.9), fps: FPS, config: { damping: 12 } });
  return (
    <AbsoluteFill>
      <Photo src={A("field.jpg")} len={6.8} z={[1.0, 1.12]} ox={[30, 62]} oy={55} />
      <Shade top={0.5} bottom={0.95} mid={40} />
      <AbsoluteFill style={{ padding: "0 64px", justifyContent: "flex-end", paddingBottom: 320 }}>
        <Kicker at={L} text="KIRKLARELİ · ULUKONAK" />
        <div style={{ marginTop: 18, display: "inline-flex", alignSelf: "flex-start", padding: "10px 26px", borderRadius: 12, background: C.wheat, fontFamily: DISP, fontWeight: 900, fontSize: 40, letterSpacing: 6, color: C.deep, transform: `scale(${tag})`, transformOrigin: "left center" }}>SATILIK</div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 18, marginTop: 20 }}>
          <Title3D at={L + 1.9} size={210} color={C.white}><Count at={L + 1.9} to={6828} dur={1.6} /></Title3D>
          <Title3D at={L + 2.2} size={100} color={C.wheat} side="#5A4210">m²</Title3D>
        </div>
        <Title3D at={L + 4.25} size={92} color={C.leaf} side="#12331F">YATIRIMLIK TARLA</Title3D>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 2 — TAPU: satellite zoom onto 39/108 + document card */
const Tapu: React.FC = () => {
  const t = useT();
  const f = useCurrentFrame();
  const L = SC.tapu.lead;
  const zoom = interpolate(t, [0, 3], [1.0, 1.9], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const draw = pr(t, L + 0.3, L + 1.6, inOut);
  const card = spring({ frame: f - s(L + 1.2), fps: FPS, config: { damping: 15, stiffness: 100 } });
  const stamp = spring({ frame: f - s(L + 2.95), fps: FPS, config: { damping: 9, stiffness: 180, mass: 0.6 } });
  const rows: [string, string][] = [["İl", "Kırklareli"], ["İlçe", "Merkez"], ["Ada", "39"], ["Parsel", "108"], ["Tapu Alanı", "6.828,53 m²"], ["Nitelik", "Tarla"]];
  return (
    <AbsoluteFill>
      <SatMap scale={zoom} tiltX={interpolate(t, [0, 3], [0, 38], cl)} rotZ={interpolate(t, [0, 5], [0, -8], cl)} draw={draw} label={pr(t, L + 1.0, L + 1.5)} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(22,36,26,.7) 0%, rgba(22,36,26,0) 22%, rgba(22,36,26,0) 46%, rgba(22,36,26,.92) 64%)" }} />
      <AbsoluteFill style={{ padding: "0 64px", paddingTop: 250 }}>
        <Kicker at={L} text="ADA / PARSEL" />
        <Title3D at={L + 0.05} size={96}>39 ADA</Title3D>
        <Title3D at={L + 1.3} size={96} color={C.wheat} side="#5A4210">108 PARSEL</Title3D>
      </AbsoluteFill>
      {/* tapu document card */}
      <AbsoluteFill style={{ perspective: 1400, alignItems: "center", justifyContent: "flex-end", paddingBottom: 260 }}>
        <div style={{ position: "relative", width: 900, borderRadius: 26, background: C.cream, padding: "26px 36px", boxShadow: "0 14px 0 #CDBF9F, 0 40px 80px rgba(0,0,0,.45)", transform: `rotateX(${(1 - card) * -80}deg) rotateY(${Math.sin(t * 0.8) * 3}deg)`, transformOrigin: "50% 100%", opacity: Math.min(1, card * 2) }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, paddingBottom: 14, borderBottom: `3px solid ${C.forest}` }}>
            <Icon n="doc" size={44} color={C.forest} sw={2.2} />
            <span style={{ fontFamily: DISP, fontWeight: 900, fontSize: 40, color: C.forest, letterSpacing: 2 }}>TAPU BİLGİSİ</span>
          </div>
          {rows.map(([k, v], i) => (
            <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "11px 4px", borderBottom: i < rows.length - 1 ? "1px solid #E5DCC8" : undefined, opacity: pr(t, L + 1.4 + i * 0.12, L + 1.8 + i * 0.12) }}>
              <span style={{ fontFamily: SANS, fontWeight: 600, fontSize: 34, color: "#6B6252" }}>{k}</span>
              <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 36, color: C.ink }}>{v}</span>
            </div>
          ))}
          {/* stamp */}
          <div style={{ position: "absolute", right: 24, top: -58, padding: "10px 18px", border: `5px solid #B42318`, borderRadius: 12, color: "#B42318", fontFamily: DISP, fontWeight: 900, fontSize: 30, lineHeight: 1.05, textAlign: "center", transform: `rotate(-12deg) scale(${interpolate(stamp, [0, 1], [2.4, 1])})`, opacity: Math.min(1, stamp * 1.5) * 0.92, background: "rgba(250,246,238,.85)" }}>
            MÜSTAKİL<br />TAM TAPU
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 3 — SHAPE: parcel lifts out of the map as a 3D slab, right-angle markers */
const Shape: React.FC = () => {
  const t = useT();
  const L = SC.shape.lead;
  const lift = interpolate(t, [L, L + 1.0], [0, 70], { ...cl, easing: Easing.out(Easing.back(1.5)) });
  const words: [string, number, string][] = [["KAREYE YAKIN", 0, C.white], ["DÜZENLİ", 1.02, C.wheat], ["KULLANIŞLI", 1.89, C.leaf]];
  return (
    <AbsoluteFill>
      <SatMap scale={2.0} tiltX={52} rotZ={interpolate(t, [0, 4.5], [-8, 14], cl)} draw={1} fill={0.2} lift={lift} label={1}>
        {/* right-angle corner markers on the lifted slab */}
        <svg width={SAT_W} height={SAT_H} style={{ position: "absolute", inset: 0, transform: `translateZ(${lift + 1}px)`, opacity: pr(t, L + 0.5, L + 1.0) }}>
          {PARCEL.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={10} fill={C.wheat} stroke={C.ink} strokeWidth={3} />
          ))}
        </svg>
      </SatMap>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(22,36,26,.7) 0%, rgba(22,36,26,0) 24%, rgba(22,36,26,0) 55%, rgba(22,36,26,.9) 74%)" }} />
      <AbsoluteFill style={{ padding: "0 64px", paddingTop: 250 }}>
        <Kicker at={0.2} text="ARAZİ ŞEKLİ" />
      </AbsoluteFill>
      <AbsoluteFill style={{ padding: "0 64px", justifyContent: "flex-end", paddingBottom: 300, gap: 6 }}>
        {words.map(([w, at, col]) => (
          <div key={w} style={{ display: "flex", alignItems: "center", gap: 22 }}>
            <div style={{ width: 66, height: 66, borderRadius: 18, background: col, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${pr(t, L + at, L + at + 0.4, Easing.out(Easing.back(2)))})` }}>
              <Icon n="check" size={44} color={C.deep} sw={3} />
            </div>
            <Title3D at={L + at} size={92} color={col}>{w}</Title3D>
          </div>
        ))}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 4 — ROADS: two official road frontages on the map, then 90 m asphalt frontage on the real road */
const Roads: React.FC = () => {
  const t = useT();
  const L = SC.roads.lead;
  const cut = L + 3.05;
  const toPhoto = pr(t, cut, cut + 0.6, inOut);
  const arrows = pr(t, L + 1.08, L + 1.8, Easing.out(Easing.back(1.4)));
  const dim = pr(t, L + 4.0, L + 5.0, inOut);
  const arrow = (side: "B" | "D") => {
    // west arrow near the visible road edge, east arrow on the opposite edge
    const [x, y] = side === "B" ? [690, 390] : [1060, 420];
    const dir = side === "B" ? -1 : 1;
    return (
      <g transform={`translate(${x} ${y}) scale(${arrows})`}>
        <path d={`M0 0 L${dir * 90} 0`} stroke={C.wheat} strokeWidth={14} strokeLinecap="round" />
        <path d={`M${dir * 90} -26 L${dir * 130} 0 L${dir * 90} 26 Z`} fill={C.wheat} />
      </g>
    );
  };
  return (
    <AbsoluteFill>
      {/* map part */}
      <AbsoluteFill style={{ opacity: 1 - toPhoto, transform: `scale(${1 + toPhoto * 0.3})` }}>
        <SatMap scale={1.75} tiltX={40} rotZ={interpolate(t, [0, 3.5], [10, 0], cl)} draw={1} fill={0.3} label={1}>
          <svg width={SAT_W} height={SAT_H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            {arrow("B")}
            {arrow("D")}
          </svg>
        </SatMap>
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(22,36,26,.7) 0%, rgba(22,36,26,0) 24%, rgba(22,36,26,0) 52%, rgba(22,36,26,.9) 72%)" }} />
        <AbsoluteFill style={{ padding: "0 64px", paddingTop: 250 }}>
          <Kicker at={L} text="YOL CEPHESİ" />
          <Title3D at={L + 0.05} size={86}>DOĞU & BATI</Title3D>
        </AbsoluteFill>
        <AbsoluteFill style={{ padding: "0 64px", justifyContent: "flex-end", paddingBottom: 300 }}>
          <Title3D at={L + 1.08} size={150} color={C.wheat} side="#5A4210">2 RESMİ</Title3D>
          <Title3D at={L + 1.35} size={100}>YOLA CEPHE</Title3D>
        </AbsoluteFill>
      </AbsoluteFill>
      {/* real road part */}
      <AbsoluteFill style={{ opacity: toPhoto, transform: `scale(${1.25 - 0.25 * toPhoto})` }}>
        <Photo src={A("road3.jpg")} t0={cut} len={3.5} z={[1.05, 1.2]} ox={[25, 45]} />
        <Shade top={0.5} bottom={0.92} mid={44} />
        {/* dimension line */}
        <AbsoluteFill style={{ alignItems: "center", paddingTop: 640 }}>
          <svg width={900} height={140}>
            <line x1={450 - 400 * dim} y1={70} x2={450 + 400 * dim} y2={70} stroke={C.white} strokeWidth={6} />
            <line x1={450 - 400 * dim} y1={40} x2={450 - 400 * dim} y2={100} stroke={C.white} strokeWidth={6} />
            <line x1={450 + 400 * dim} y1={40} x2={450 + 400 * dim} y2={100} stroke={C.white} strokeWidth={6} />
          </svg>
        </AbsoluteFill>
        <AbsoluteFill style={{ padding: "0 64px", justifyContent: "flex-end", paddingBottom: 300 }}>
          <Kicker at={cut + 0.2} text="KÖY ASFALT YOLU" />
          <div style={{ display: "flex", alignItems: "baseline", gap: 16 }}>
            <Title3D at={L + 4.0} size={220} color={C.white}><Count at={L + 4.0} to={90} dur={1.0} /></Title3D>
            <Title3D at={L + 4.1} size={110} color={C.wheat} side="#5A4210">METRE</Title3D>
          </div>
          <Title3D at={L + 4.4} size={70} color={C.leaf} side="#12331F">ASFALT CEPHE</Title3D>
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 5 — LOCATION: distances to Ulukonak village and the Edirne–Kırklareli dual road */
const Loc: React.FC = () => {
  const t = useT();
  const L = SC.loc.lead;
  const lineA = pr(t, L + 0.2, L + 1.4, inOut);
  const lineB = pr(t, L + 2.9, L + 4.3, inOut);
  const card = (at: number, icon: string, title: string, to: number, accent: string) => {
    const p = pr(t, at, at + 0.6);
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 24, padding: "22px 30px", borderRadius: 28, background: "rgba(250,246,238,.96)", boxShadow: "0 12px 0 #CDBF9F, 0 30px 60px rgba(0,0,0,.4)", opacity: p, transform: `perspective(900px) rotateX(${(1 - p) * -70}deg)`, transformOrigin: "50% 0%" }}>
        <div style={{ width: 84, height: 84, borderRadius: 22, background: accent, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <Icon n={icon} size={50} color={C.white} sw={2.3} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 34, color: "#5B5446" }}>{title}</div>
          <div style={{ fontFamily: DISP, fontWeight: 900, fontSize: 84, lineHeight: 1, color: C.ink }}><Count at={at + 0.1} to={to} dur={1.0} /> <span style={{ fontSize: 44, color: accent }}>m</span></div>
        </div>
      </div>
    );
  };
  return (
    <AbsoluteFill>
      <Photo src={A("road2.jpg")} len={8} z={[1.08, 1.22]} ox={[30, 50]} dim={0.15} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(22,36,26,.6) 0%, rgba(22,36,26,.2) 25%, rgba(22,36,26,.35) 45%, rgba(22,36,26,.92) 62%)" }} />
      {/* simple route diagram in 3D */}
      <AbsoluteFill style={{ perspective: 1200, alignItems: "center", paddingTop: 300 }}>
        <div style={{ position: "relative", width: 940, height: 560, transform: `rotateX(38deg) rotateZ(${interpolate(t, [0, 8], [-4, 4], cl)}deg)` }}>
          <svg width={940} height={560} style={{ position: "absolute", inset: 0 }}>
            <path d="M470 300 C 360 250, 250 210, 150 140" fill="none" stroke={C.wheat} strokeWidth={12} strokeLinecap="round" strokeDasharray="2 22" pathLength={1} opacity={lineA > 0 ? 1 : 0} />
            <path d="M470 300 C 360 250, 250 210, 150 140" fill="none" stroke={C.wheat} strokeWidth={12} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - lineA} />
            <path d="M470 300 C 600 330, 700 400, 820 470" fill="none" stroke={C.leaf} strokeWidth={12} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - lineB} />
            <circle cx={150} cy={140} r={22 * lineA} fill={C.wheat} stroke={C.ink} strokeWidth={5} />
            <circle cx={820} cy={470} r={22 * lineB} fill={C.leaf} stroke={C.ink} strokeWidth={5} />
            <rect x={445} y={275} width={50} height={50} rx={10} fill={C.white} stroke={C.ink} strokeWidth={5} />
          </svg>
          <div style={{ position: "absolute", left: 90, top: 60, fontFamily: SANS, fontWeight: 800, fontSize: 30, color: C.white, opacity: lineA, textShadow: "0 2px 8px rgba(0,0,0,.6)" }}>Ulukonak</div>
          <div style={{ position: "absolute", left: 640, top: 500, fontFamily: SANS, fontWeight: 800, fontSize: 30, color: C.white, opacity: lineB, textShadow: "0 2px 8px rgba(0,0,0,.6)" }}>Duble yol</div>
          <div style={{ position: "absolute", left: 420, top: 330, fontFamily: SANS, fontWeight: 800, fontSize: 28, color: C.white, textShadow: "0 2px 8px rgba(0,0,0,.6)" }}>Arazi</div>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ padding: "0 64px", paddingTop: 250 }}>
        <Kicker at={L} text="KONUM & ULAŞIM" />
      </AbsoluteFill>
      <AbsoluteFill style={{ padding: "0 64px", justifyContent: "flex-end", paddingBottom: 290, gap: 24 }}>
        {card(L + 0.2, "home", "Ulukonak Köyü'ne", 1800, C.clay)}
        {card(L + 2.94, "road", "Edirne – Kırklareli Duble Yolu", 1300, C.forest)}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 6 — INVEST: why this land checklist */
const Invest: React.FC = () => {
  const t = useT();
  const L = SC.invest.lead;
  const items = ["6.828 m² geniş alan", "2 resmi yola cephe", "90 m asfalt yol cephesi", "Müstakil & tam tapu", "Düzenli arazi şekli", "Köye ve ana yola yakın"];
  return (
    <AbsoluteFill>
      <Photo src={A("tree.jpg")} len={7} z={[1.04, 1.16]} ox={[60, 40]} dim={0.1} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(22,36,26,.7) 0%, rgba(22,36,26,.25) 22%, rgba(22,36,26,.55) 40%, rgba(22,36,26,.94) 58%)" }} />
      <AbsoluteFill style={{ padding: "0 64px", paddingTop: 250 }}>
        <Title3D at={L} size={84}>BUGÜNÜN VE</Title3D>
        <Title3D at={L + 0.35} size={84} color={C.wheat} side="#5A4210">GELECEĞİN</Title3D>
        <Title3D at={L + 0.7} size={84} color={C.leaf} side="#12331F">YATIRIMI</Title3D>
      </AbsoluteFill>
      <AbsoluteFill style={{ padding: "0 64px", justifyContent: "flex-end", paddingBottom: 290 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 14 }}>
          {items.map((it, i) => {
            const at = L + 1.0 + i * 0.42;
            const p = pr(t, at, at + 0.45);
            return (
              <div key={it} style={{ display: "flex", alignItems: "center", gap: 18, opacity: p, transform: `translateX(${(1 - p) * -60}px)` }}>
                <div style={{ width: 52, height: 52, borderRadius: 14, background: C.wheat, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <Icon n="check" size={36} color={C.deep} sw={3} />
                </div>
                <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 44, color: C.white }}>{it}</span>
              </div>
            );
          })}
        </div>
        <div style={{ marginTop: 30, opacity: pr(t, L + 2.36, L + 2.8) }}>
          <span style={{ display: "inline-block", padding: "12px 26px", borderRadius: 14, background: "#B42318", fontFamily: DISP, fontWeight: 900, fontSize: 44, color: C.white, letterSpacing: 1 }}>FIRSATI KAÇIRMAYIN!</span>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 7 — END: original logo colours on cream, static phone */
const End: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const L = SC.end.lead;
  const logo = spring({ frame: f - s(0.3), fps: FPS, config: { damping: 15, stiffness: 90 } });
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${C.white} 0%, ${C.cream} 100%)` }}>
      {/* field strip at the bottom (real photo) */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 520, overflow: "hidden", WebkitMaskImage: "linear-gradient(180deg, transparent 0%, black 45%)", maskImage: "linear-gradient(180deg, transparent 0%, black 45%)" }}>
        <Img src={A("field.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 30%", transform: `scale(${1.05 + t * 0.01})`, filter: "saturate(1.15)" }} />
      </div>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 260, perspective: 1300 }}>
        <div style={{ transform: `rotateY(${(1 - logo) * 80}deg) scale(${0.8 + 0.2 * logo})`, opacity: Math.min(1, logo * 1.5) }}>
          <Img src={T("r/logo_dark.png")} style={{ width: 620 }} />
        </div>
        <div style={{ marginTop: 60, fontFamily: DISP, fontWeight: 900, fontSize: 72, color: C.ink, opacity: pr(t, L, L + 0.6) }}>DETAYLI BİLGİ</div>
        <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 40, color: "#6B4A33", marginTop: 8, opacity: pr(t, L + 0.9, L + 1.4) }}>ve araziyi yerinde görmek için</div>
        {/* static phone — no motion */}
        <div style={{ marginTop: 60, borderRadius: 24, background: C.ink, padding: "28px 52px", display: "flex", alignItems: "center", gap: 20 }}>
          <Icon n="phone" size={54} color="#C08A5B" sw={2.4} />
          <span style={{ fontFamily: DISP, fontWeight: 800, fontSize: 64, color: C.white, whiteSpace: "nowrap" }}>{PHONE}</span>
        </div>
        <div style={{ marginTop: 34, fontFamily: SANS, fontWeight: 800, fontSize: 32, letterSpacing: 8, color: C.forest }}>KIRKLARELİ · 6.828 m² TARLA</div>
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
  const intro = pr(t, 0.2, 0.9);
  const prog = f / endAt;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 44, top: 48, padding: "12px 20px", borderRadius: 18, background: "rgba(255,255,255,.96)", boxShadow: "0 10px 28px rgba(0,0,0,.28)", opacity: intro }}>
        <Img src={T("r/logo_dark.png")} style={{ width: 172, display: "block" }} />
      </div>
      <div style={{ position: "absolute", right: 48, top: 66, padding: "10px 22px", borderRadius: 12, background: C.wheat, fontFamily: DISP, fontWeight: 900, fontSize: 30, letterSpacing: 3, color: C.deep, opacity: intro }}>SATILIK TARLA</div>
      {/* static phone */}
      <div style={{ position: "absolute", left: 60, bottom: 104, padding: "8px 18px", borderRadius: 12, background: "rgba(22,36,26,.78)", fontFamily: DISP, fontWeight: 800, fontSize: 36, color: C.white }}>{PHONE}</div>
      <div style={{ position: "absolute", left: 60, right: 60, bottom: 72, height: 6, borderRadius: 6, background: "rgba(255,255,255,.2)" }}>
        <div style={{ width: `${prog * 100}%`, height: "100%", borderRadius: 6, background: C.wheat }} />
      </div>
    </AbsoluteFill>
  );
};

/* ================================================================= ROOT */
const COMP: Record<string, React.FC> = { hook: Hook, tapu: Tapu, shape: Shape, roads: Roads, loc: Loc, invest: Invest, end: End };

export const Tarla: React.FC = () => {
  const total = TARLA_TOTAL;
  return (
    <AbsoluteFill style={{ background: C.deep }}>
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
      <Film />
      <Chrome />
      {SCENES_DEF.map((d) => (
        <Sequence key={`a-${d.k}`} from={SC[d.k].from + s(d.lead)} name={`vo-${d.k}`}>
          <Audio src={T(`vo/${d.file}.mp3`)} />
        </Sequence>
      ))}
      <Audio src={T("music.mp3")} volume={(f) => interpolate(f, [0, 20, total - 60, total - 5], [0, 0.2, 0.2, 0], cl)} />
    </AbsoluteFill>
  );
};
