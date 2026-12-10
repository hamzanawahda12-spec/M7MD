import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  OffthreadVideo,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { loadFont as loadMessiri } from "@remotion/google-fonts/ElMessiri";
import { loadFont as loadTajawal } from "@remotion/google-fonts/Tajawal";
import { loadFont as loadCormorant } from "@remotion/google-fonts/CormorantGaramond";

const { fontFamily: AR_HEAD } = loadMessiri("normal", { weights: ["500", "600", "700"], subsets: ["arabic", "latin"] });
const { fontFamily: AR_BODY } = loadTajawal("normal", { weights: ["400", "500", "700", "800"], subsets: ["arabic", "latin"] });
const NUMS: React.CSSProperties = { fontVariantNumeric: "lining-nums tabular-nums" };
const { fontFamily: SERIF } = loadCormorant("normal", { weights: ["500", "600", "700"], subsets: ["latin", "latin-ext"] });

const FPS = 30;
const W = 1080;
const H = 1920;
const s = (x: number) => Math.round(x * FPS);
const K = (n: string) => staticFile(`kayasehir/${n}`);
const A = (n: string) => K(`a/${n}`);

/* ------------------------------------------------------------------ tokens */
const C = {
  forest: "#0E2A20",
  pine: "#16392C",
  gold: "#CBA968",
  goldL: "#E7CF9B",
  ivory: "#F6F1E7",
  ink: "#141414",
  mute: "#B9C2B6",
};
const PHONE = "+90 534 878 42 22";

const ease = Easing.bezier(0.16, 1, 0.3, 1);
const inOut = Easing.bezier(0.65, 0, 0.35, 1);
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const pr = (t: number, a: number, b: number, e = ease) => interpolate(t, [a, b], [0, 1], { ...cl, easing: e });
const useT = () => useCurrentFrame() / FPS;

/* ------------------------------------------------------------------ icons */
const ICONS: Record<string, React.ReactNode> = {
  gym: <path d="M6 7v10M18 7v10M3 9.5v5M21 9.5v5M6 12h12" />,
  sauna: <><path d="M3 21h18M5 21V10l7-6 7 6v11" /><path d="M9 21v-5h6v5" /></>,
  steam: <path d="M7 21c0-3 3-3 3-6s-3-3-3-6M12 21c0-3 3-3 3-6s-3-3-3-6M17 21c0-3 3-3 3-6s-3-3-3-6" />,
  hammam: <><path d="M4 12a8 8 0 0116 0" /><path d="M3 12h18v2a7 7 0 01-7 7h-4a7 7 0 01-7-7z" /><path d="M12 4V2" /></>,
  metro: <><rect x="5" y="3" width="14" height="14" rx="4" /><path d="M5 10h14M8 21l2-4M16 21l-2-4" /></>,
  hosp: <><rect x="3" y="3" width="18" height="18" rx="4" /><path d="M12 7v10M7 12h10" /></>,
  bag: <><path d="M5 8h14l-1 13H6z" /><path d="M9 8a3 3 0 016 0" /></>,
  plane: <path d="M10 14L3 11l1-2 7 1 5-6h2l-2 7 5 1 1 2-6 0-3 6h-2l1-6z" />,
  phone: <path d="M5 3h4l2 5-2.5 1.5a11 11 0 006 6L16 13l5 2v4a2 2 0 01-2 2A16 16 0 013 5a2 2 0 012-2z" />,
  leaf: <><path d="M5 19c0-9 5-14 15-15-1 10-6 15-15 15z" /><path d="M5 19l8-8" /></>,
};
const Icon: React.FC<{ n: string; size?: number; color?: string; sw?: number }> = ({ n, size = 44, color = C.gold, sw = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
    {ICONS[n]}
  </svg>
);

/* ------------------------------------------------------------------ media */
const Grade = "contrast(1.06) saturate(1.08) brightness(1.02)";

const Vid: React.FC<{ src: string; rate?: number; from?: number; z?: [number, number]; len?: number; dim?: number }> = ({ src, rate = 1, from = 0, z = [1.0, 1.08], len = 6, dim = 0 }) => {
  const t = useT();
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: C.forest }}>
      <OffthreadVideo src={K(src)} muted playbackRate={rate} startFrom={s(from)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${interpolate(t, [0, len], z, cl)})`, filter: `${Grade} brightness(${1 - dim})` }} />
    </AbsoluteFill>
  );
};

const Pic: React.FC<{ src: string; t0?: number; len?: number; z?: [number, number]; ox?: [number, number]; oy?: [number, number]; ry?: [number, number]; rx?: [number, number]; dim?: number }> = ({
  src, t0 = 0, len = 5, z = [1.06, 1.16], ox = [50, 50], oy = [50, 50], ry = [0, 0], rx = [0, 0], dim = 0,
}) => {
  const t = useT();
  const p = pr(t, t0, t0 + len, Easing.inOut(Easing.sin));
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: C.forest, perspective: ry[0] || ry[1] || rx[0] || rx[1] ? 1500 : undefined }}>
      <AbsoluteFill style={{ transform: `${ry[0] || ry[1] || rx[0] || rx[1] ? `rotateY(${interpolate(p, [0, 1], ry)}deg) rotateX(${interpolate(p, [0, 1], rx)}deg) ` : ""}scale(${interpolate(p, [0, 1], z)})` }}>
        <Img src={A(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: `${interpolate(p, [0, 1], ox)}% ${interpolate(p, [0, 1], oy)}%`, filter: `${Grade} brightness(${1 - dim})` }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** cinematic finish: soft vignette + light film grain (keeps it photographic) */
const Finish: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 0.035 }}>
        <filter id="kg"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f % 24} /></filter>
        <rect width={W} height={H} filter="url(#kg)" />
      </svg>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 58%, rgba(0,0,0,.32) 100%)" }} />
    </AbsoluteFill>
  );
};

const Shade: React.FC<{ top?: number; bottom?: number; mid?: number }> = ({ top = 0.5, bottom = 0.9, mid = 48 }) => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(14,42,32,${top}) 0%, rgba(14,42,32,0) 22%, rgba(14,42,32,0) ${mid}%, rgba(14,42,32,${bottom * 0.78}) ${mid + 18}%, rgba(14,42,32,${bottom}) 100%)` }} />
);

/* ------------------------------------------------------------ typography */
const ext = (d: number, col: string) => {
  const a: string[] = [];
  for (let i = 1; i <= d; i++) a.push(`${i * 0.5}px ${i}px 0 ${col}`);
  a.push(`0 ${d + 12}px 30px rgba(0,0,0,.45)`);
  return a.join(",");
};

/** Arabic headline that unmasks with a soft 3D tilt (RTL) */
const ArT: React.FC<{ at: number; children: React.ReactNode; size?: number; color?: string; depth?: number; side?: string; style?: React.CSSProperties; font?: string; weight?: number }> = ({
  at, children, size = 96, color = C.ivory, depth = 0, side = "#06140F", style, font = AR_HEAD, weight = 700,
}) => {
  const f = useCurrentFrame();
  const sp = spring({ frame: f - s(at), fps: FPS, config: { damping: 18, stiffness: 110, mass: 0.9 } });
  return (
    <div style={{ perspective: 1100, direction: "rtl", ...style }}>
      <div style={{ fontFamily: font, fontWeight: weight, fontSize: size, lineHeight: 1.25, color, textShadow: depth ? ext(depth, side) : "0 6px 26px rgba(0,0,0,.45)", opacity: Math.min(1, sp * 1.5), transform: `translateY(${(1 - sp) * 40}px) rotateX(${(1 - sp) * 60}deg)`, transformOrigin: "50% 100%", clipPath: `inset(0 0 ${(1 - Math.min(1, sp * 1.3)) * 100}% 0)` }}>
        {children}
      </div>
    </div>
  );
};

/** gold hairline + small caps label */
const Label: React.FC<{ at: number; text: string; color?: string; align?: "flex-start" | "flex-end" | "center" }> = ({ at, text, color = C.gold, align = "flex-end" }) => {
  const t = useT();
  const p = pr(t, at, at + 0.7);
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: align, gap: 16, opacity: p, direction: "rtl" }}>
      <span style={{ fontFamily: AR_BODY, fontWeight: 700, fontSize: 34, color, letterSpacing: 1 }}>{text}</span>
      <div style={{ width: 90 * p, height: 2, background: color }} />
    </div>
  );
};

const Num: React.FC<{ at: number; to: number; dur?: number; prefix?: string }> = ({ at, to, dur = 1.2, prefix = "" }) => {
  const t = useT();
  return <>{prefix}{Math.round(to * pr(t, at, at + dur, Easing.out(Easing.cubic))).toLocaleString("en-US")}</>;
};

/* --------------------------------------------- 1. drone site map (annotated) */
const ROAD = "M40 520 C 180 680, 330 860, 470 1000 S 760 1270, 1080 1520";
const PARCEL = "500,900 640,860 900,880 1010,940 1040,1160 940,1210 760,1150 590,1020";
const SiteMap: React.FC<{ road: number; park: number; parcel: number; count: number; countAt: number; zoom?: [number, number]; len?: number }> = ({ road, park, parcel, count, countAt, zoom = [1.0, 1.18], len = 8 }) => {
  const t = useT();
  const z = interpolate(t, [0, len], zoom, { ...cl, easing: Easing.inOut(Easing.sin) });
  const glow = 0.55 + 0.45 * Math.sin(t * 5);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: C.forest }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "62% 52%" }}>
        <Img src={A("still_site.jpg")} style={{ width: W, height: H, objectFit: "cover", filter: Grade }} />
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {/* park glow */}
          <path d="M0 1080 C 120 1000, 280 1150, 420 1300 S 620 1560, 560 1920 L 0 1920 Z" fill={`rgba(116,198,157,${0.22 * park})`} stroke={`rgba(160,230,190,${0.9 * park})`} strokeWidth={4} strokeDasharray="14 12" />
          {/* road */}
          <path d={ROAD} fill="none" stroke={C.goldL} strokeWidth={14} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - road} opacity={0.95} />
          {/* parcel */}
          <polygon points={PARCEL} fill={`rgba(203,169,104,${(0.28 + 0.1 * glow) * parcel})`} stroke={C.goldL} strokeWidth={7} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - parcel} style={{ filter: `drop-shadow(0 0 ${14 * glow * parcel}px ${C.gold})` }} />
        </svg>
        {/* road label along the road */}
        <div style={{ position: "absolute", left: 120, top: 600, transform: "rotate(47deg)", transformOrigin: "0 0", opacity: road, direction: "rtl" }}>
          <span style={{ fontFamily: AR_HEAD, fontWeight: 700, fontSize: 40, color: C.ink, background: C.goldL, padding: "4px 18px", borderRadius: 8 }}>شارع الاستقلال</span>
        </div>
      </AbsoluteFill>
        {/* park label */}
        <div style={{ position: "absolute", left: 70, top: 1300, opacity: park, transform: `translateY(${(1 - park) * 30}px)`, direction: "rtl" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, background: "rgba(14,42,32,.82)", border: `2px solid ${C.goldL}`, padding: "12px 22px", borderRadius: 16 }}>
            <Icon n="leaf" size={40} color="#9BE3BC" sw={2} />
            <span style={{ fontFamily: AR_HEAD, fontWeight: 700, fontSize: 40, color: C.ivory }}>حديقة شاملار الطبيعية</span>
          </div>
        </div>
      {/* 3D area counter over the parcel */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 640, display: "flex", justifyContent: "center", perspective: 900, opacity: count }}>
        <div style={{ transform: `rotateX(${(1 - count) * 70}deg) translateZ(${count * 20}px)`, textAlign: "center" }}>
          <div style={{ ...NUMS, fontFamily: SERIF, fontWeight: 700, fontSize: 190, lineHeight: 0.9, color: C.ivory, textShadow: ext(10, "#7A5F2E") }}>
            <Num at={countAt} to={8000} dur={1.3} /><span style={{ fontSize: 100, color: C.goldL }}> m²</span>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------- 2. "rise": real site → bars rising → aerial render */
const RiseReveal: React.FC<{ p: number; t0?: number; len?: number }> = ({ p, t0 = 0, len = 6 }) => {
  const N = 12;
  return (
    <AbsoluteFill style={{ background: C.forest }}>
      <Pic src="aerial_bp.jpg" t0={t0} len={len} z={[1.12, 1.22]} ox={[58, 62]} />
      {(() => {
        const qs = Array.from({ length: N }).map((_, i) => {
          const d = Math.abs(i - N / 2) / (N / 2);
          return interpolate(p, [d * 0.35, d * 0.35 + 0.55], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
        });
        // single image layer, clipped by one polygon made of N rising bars
        const pts: string[] = ["0% 100%"];
        qs.forEach((q, i) => {
          const x0 = (i / N) * 100, x1 = ((i + 1) / N) * 100, y = (1 - q) * 100;
          pts.push(`${x0}% ${y}%`, `${x1}% ${y}%`);
        });
        pts.push("100% 100%");
        return (
          <>
            <AbsoluteFill style={{ clipPath: `polygon(${pts.join(",")})` }}>
              <Pic src="aerial.jpg" t0={t0} len={len} z={[1.12, 1.22]} ox={[58, 62]} />
            </AbsoluteFill>
            <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
              {qs.map((q, i) => (q > 0 && q < 1 ? <rect key={i} x={(i / N) * W} y={(1 - q) * H - 3} width={W / N} height={6} fill={C.goldL} /> : null))}
            </svg>
          </>
        );
      })()}
    </AbsoluteFill>
  );
};

/* ------------------------------------ 3. blueprint facade → colour (scan) */
const BlueprintReveal: React.FC<{ p: number; t0?: number; len?: number }> = ({ p, t0 = 0, len = 6 }) => {
  const x = p * 125 - 12;
  return (
    <AbsoluteFill style={{ background: C.forest }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 40%, ${C.pine}, ${C.forest})` }} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 0.12 }}>
        {Array.from({ length: 13 }).map((_, i) => <line key={`v${i}`} x1={i * 90} y1={0} x2={i * 90} y2={H} stroke={C.goldL} />)}
        {Array.from({ length: 22 }).map((_, i) => <line key={`h${i}`} x1={0} y1={i * 90} x2={W} y2={i * 90} stroke={C.goldL} />)}
      </svg>
      <AbsoluteFill style={{ opacity: 0.95 }}>
        <Pic src="facade_bp.jpg" t0={t0} len={len} z={[1.08, 1.16]} ox={[58, 52]} />
      </AbsoluteFill>
      <AbsoluteFill style={{ clipPath: `polygon(0 0, ${x}% 0, ${x - 18}% 100%, 0 100%)` }}>
        <Pic src="facade.jpg" t0={t0} len={len} z={[1.08, 1.16]} ox={[58, 52]} />
      </AbsoluteFill>
      {p > 0 && p < 1 && (
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <line x1={(x / 100) * W} y1={0} x2={((x - 18) / 100) * W} y2={H} stroke={C.goldL} strokeWidth={6} style={{ filter: `drop-shadow(0 0 18px ${C.gold})` }} />
        </svg>
      )}
    </AbsoluteFill>
  );
};

/* --------------------------------- 4. interior sketch → painted (radial brush) */
const SketchReveal: React.FC<{ p: number; t0?: number; len?: number }> = ({ p, t0 = 0, len = 5 }) => (
  <AbsoluteFill style={{ background: C.ivory }}>
    <AbsoluteFill style={{ filter: "invert(1) grayscale(1) contrast(1.3)", opacity: 0.85 }}>
      <Pic src="living_lines.png" t0={t0} len={len} z={[1.05, 1.14]} ox={[40, 48]} />
    </AbsoluteFill>
    <AbsoluteFill style={{ background: "rgba(246,241,231,.25)" }} />
    <AbsoluteFill style={{ clipPath: `circle(${p * 120}% at 42% 55%)` }}>
      <Pic src="living.jpg" t0={t0} len={len} z={[1.05, 1.14]} ox={[40, 48]} />
    </AbsoluteFill>
  </AbsoluteFill>
);

/* --------------------------------------------------------- glass chip */
const Chip: React.FC<{ at: number; icon?: string; text: string; sub?: string; big?: boolean }> = ({ at, icon, text, sub, big }) => {
  const f = useCurrentFrame();
  const sp = spring({ frame: f - s(at), fps: FPS, config: { damping: 15, stiffness: 150, mass: 0.7 } });
  return (
    <div style={{ perspective: 900 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 20, direction: "rtl", padding: big ? "22px 30px" : "16px 26px", borderRadius: 22, background: "rgba(14,42,32,.86)", border: `1.5px solid rgba(231,207,155,.7)`, boxShadow: "0 20px 50px rgba(0,0,0,.35)", opacity: Math.min(1, sp * 1.6), transform: `rotateY(${(1 - sp) * -70}deg) translateX(${(1 - sp) * 40}px)`, transformOrigin: "right center" }}>
        {icon && (
          <div style={{ width: big ? 76 : 64, height: big ? 76 : 64, borderRadius: 18, border: `1.5px solid ${C.gold}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <Icon n={icon} size={big ? 46 : 38} color={C.goldL} />
          </div>
        )}
        <div>
          <div style={{ fontFamily: AR_HEAD, fontWeight: 700, fontSize: big ? 50 : 42, color: C.ivory, lineHeight: 1.2 }}>{text}</div>
          {sub && <div style={{ fontFamily: AR_BODY, fontWeight: 500, fontSize: 30, color: C.mute }}>{sub}</div>}
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------- transitions (both scenes move) */
type Tr = "none" | "whip" | "flip" | "zoom" | "rise" | "cube" | "iris";
const tf = (type: Tr, p: number, dir: "in" | "out") => {
  const q = dir === "in" ? 1 - p : p;
  const g = dir === "in" ? 1 : -1;
  switch (type) {
    case "whip": return `translateX(${-g * q * W * 1.05}px) skewX(${g * q * 8}deg)`;
    case "flip": return dir === "in" ? `rotateY(${-q * 90}deg)` : `rotateY(${q * 90}deg)`;
    case "zoom": return dir === "in" ? `scale(${1.6 - 0.6 * p})` : `scale(${1 + 0.5 * p})`;
    case "rise": return `translateY(${g * q * H}px)`;
    case "cube": return `translateZ(${-W / 2}px) rotateY(${(dir === "in" ? -1 : 1) * q * 90}deg) translateZ(${W / 2}px)`;
    default: return "none";
  }
};
const OVER = 14;
type SceneDef = { k: string; dur: number; tr: Tr };
const mkTimeline = (defs: SceneDef[]) => {
  const out: Record<string, { from: number; dur: number; tr: Tr; next?: Tr }> = {};
  let acc = 0;
  defs.forEach((d, i) => {
    out[d.k] = { from: s(acc), dur: s(d.dur), tr: d.tr, next: defs[i + 1]?.tr };
    acc += d.dur;
  });
  return { SC: out, total: s(acc) };
};

const Stage: React.FC<{ info: { dur: number; tr: Tr; next?: Tr }; children: React.ReactNode }> = ({ info, children }) => {
  const f = useCurrentFrame();
  let transform = "none";
  let opacity = 1;
  let clip: string | undefined;
  let flash = 0;
  if (info.tr !== "none" && f < OVER) {
    const p = interpolate(f, [0, OVER], [0, 1], { ...cl, easing: inOut });
    if (info.tr === "iris") clip = `circle(${p * 120}% at 50% 50%)`;
    else transform = tf(info.tr, p, "in");
    if (info.tr === "zoom") opacity = p;
    flash = Math.sin(Math.PI * p);
  } else if (info.next && info.next !== "none" && info.next !== "iris" && f >= info.dur) {
    const p = interpolate(f, [info.dur, info.dur + OVER], [0, 1], { ...cl, easing: inOut });
    transform = tf(info.next, p, "out");
  }
  return (
    <AbsoluteFill style={{ perspective: 1700 }}>
      <AbsoluteFill style={{ transform, opacity, clipPath: clip, overflow: "hidden", backfaceVisibility: "hidden" }}>
        {children}
        {/* warm light-leak on entry */}
        {flash > 0.01 && <AbsoluteFill style={{ background: `radial-gradient(circle at 80% 20%, rgba(255,214,150,${0.55 * flash}), rgba(255,180,90,${0.15 * flash}) 40%, rgba(0,0,0,0) 70%)`, mixBlendMode: "screen" }} />}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------- brand chrome */
const Corner: React.FC<{ until: number }> = ({ until }) => {
  const f = useCurrentFrame();
  if (f >= until) return null;
  const o = interpolate(f, [6, 18], [0, 1], cl);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 44, top: 48, padding: "12px 20px", borderRadius: 18, background: "rgba(246,241,231,.96)", boxShadow: "0 10px 28px rgba(0,0,0,.3)", opacity: o }}>
        <Img src={A("logo_dark.png")} style={{ width: 168, display: "block" }} />
      </div>
      {/* phone: static */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 92, display: "flex", justifyContent: "center", opacity: o }}>
        <div style={{ padding: "10px 26px", borderRadius: 14, background: "rgba(14,42,32,.82)", border: `1.5px solid ${C.gold}`, ...NUMS, fontFamily: SERIF, fontWeight: 700, fontSize: 42, color: C.ivory, letterSpacing: 1 }}>{PHONE}</div>
      </div>
    </AbsoluteFill>
  );
};

const EndCard: React.FC<{ line?: boolean }> = ({ line = true }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const logo = spring({ frame: f - 4, fps: FPS, config: { damping: 16, stiffness: 90 } });
  return (
    <AbsoluteFill>
      <Pic src="sunset.jpg" len={5} z={[1.25, 1.35]} ox={[48, 52]} oy={[45, 45]} dim={0.1} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(14,42,32,.25) 0%, rgba(14,42,32,.55) 40%, rgba(14,42,32,.92) 75%)" }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", perspective: 1400 }}>
        <div style={{ width: 860, padding: "60px 40px 56px", borderRadius: 44, background: C.ivory, boxShadow: "0 40px 100px rgba(0,0,0,.5)", display: "flex", flexDirection: "column", alignItems: "center", transform: `rotateY(${(1 - logo) * -80}deg) scale(${0.85 + 0.15 * logo})`, opacity: Math.min(1, logo * 1.5) }}>
          <Img src={A("logo_dark.png")} style={{ width: 520 }} />
          <div style={{ width: 120, height: 2, background: C.gold, margin: "34px 0 26px" }} />
          {line && <div style={{ fontFamily: AR_HEAD, fontWeight: 700, fontSize: 54, color: C.forest, direction: "rtl", opacity: pr(t, 0.4, 0.9) }}>للأسعار وخطط الدفع تواصل معنا</div>}
          {/* static phone */}
          <div style={{ marginTop: 30, padding: "22px 44px", borderRadius: 20, background: C.forest, display: "flex", alignItems: "center", gap: 18 }}>
            <Icon n="phone" size={50} color={C.goldL} sw={2} />
            <span style={{ ...NUMS, fontFamily: SERIF, fontWeight: 700, fontSize: 62, color: C.ivory, whiteSpace: "nowrap" }}>{PHONE}</span>
          </div>
          <div style={{ marginTop: 24, fontFamily: AR_BODY, fontWeight: 700, fontSize: 32, color: "#7A5F2E", direction: "rtl" }}>باشاك شهير · كايا شهير · إسطنبول</div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Sfx: React.FC<{ at: number; n: "whoosh" | "impact" | "riser" | "shimmer"; v?: number }> = ({ at, n, v = 0.5 }) => (
  <Sequence from={Math.max(0, s(at))} durationInFrames={s(2)}>
    <Audio src={K(`sfx/${n}.wav`)} volume={v} />
  </Sequence>
);

/* =========================================================================
   VIDEO A — with Arabic voice-over (≤ 40 s)
   ========================================================================= */
const A_DEF: SceneDef[] = [
  { k: "hook", dur: 4.35, tr: "none" },
  { k: "land", dur: 7.75, tr: "zoom" },
  { k: "build", dur: 6.15, tr: "whip" },
  { k: "types", dur: 3.3, tr: "cube" },
  { k: "amen", dur: 4.85, tr: "flip" },
  { k: "loc", dur: 6.25, tr: "whip" },
  { k: "invest", dur: 3.35, tr: "rise" },
  { k: "end", dur: 3.75, tr: "iris" },
];
const TA = mkTimeline(A_DEF);
export const KAYA_A_TOTAL = TA.total;
const VO_A: [string, string, number][] = [
  ["hook", "l1", 0.3], ["land", "l2", 0.15], ["build", "l3", 0.15], ["amen", "l5", 0.2], ["loc", "l6", 0.1], ["invest", "invest", 0.1], ["end", "end", 0.25],
];

const A_Hook: React.FC = () => (
  <AbsoluteFill>
    <Vid src="d_forest.mp4" rate={1} z={[1.15, 1.0]} len={4.5} />
    <Shade top={0.45} bottom={0.92} mid={40} />
    <AbsoluteFill style={{ padding: "0 70px", justifyContent: "flex-end", paddingBottom: 330, alignItems: "flex-end" }}>
      <Label at={0.25} text="باشاك شهير · كايا شهير" />
      <ArT at={0.3} size={112} depth={0} style={{ marginTop: 18, textAlign: "right" }}>فخامة السكن</ArT>
      <ArT at={1.15} size={112} color={C.goldL} style={{ textAlign: "right" }}>وسط الطبيعة</ArT>
    </AbsoluteFill>
  </AbsoluteFill>
);

const A_Land: React.FC = () => {
  const t = useT();
  const L = 0.15;
  return (
    <AbsoluteFill>
      <SiteMap road={pr(t, 0.2, 1.4, inOut)} park={pr(t, L + 0.6, L + 1.4)} parcel={pr(t, L + 3.3, L + 4.6, inOut)} count={pr(t, L + 5.2, L + 5.7)} countAt={L + 5.28} len={7.8} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(14,42,32,.65) 0%, rgba(14,42,32,0) 18%)" }} />
      <AbsoluteFill style={{ padding: "0 70px", paddingTop: 250, alignItems: "flex-end" }}>
        <Label at={0.2} text="مقابل الحديقة مباشرةً" />
      </AbsoluteFill>
      <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 220 }}>
        <div style={{ fontFamily: AR_HEAD, fontWeight: 700, fontSize: 52, color: C.ivory, direction: "rtl", opacity: pr(t, L + 5.5, L + 6.1), textShadow: "0 4px 18px rgba(0,0,0,.6)" }}>مساحة الأرض</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const A_Build: React.FC = () => {
  const t = useT();
  const L = 0.15;
  const floor = Math.max(1, Math.min(5, Math.floor(1 + 4 * pr(t, L + 1.86, L + 2.9, Easing.out(Easing.quad)))));
  return (
    <AbsoluteFill>
      <RiseReveal p={pr(t, 0.1, 2.0, inOut)} len={6.2} />
      <Shade top={0.55} bottom={0.94} mid={38} />
      <AbsoluteFill style={{ padding: "0 70px", paddingTop: 250, alignItems: "flex-end" }}>
        <Label at={L} text="تفاصيل المشروع" />
      </AbsoluteFill>
      <AbsoluteFill style={{ padding: "0 70px", justifyContent: "flex-end", paddingBottom: 260, alignItems: "flex-end", gap: 8 }}>
        <div style={{ display: "flex", gap: 26, direction: "rtl", alignItems: "flex-end" }}>
          {[
            [<>4</>, "مبانٍ منخفضة", L],
            [<>{floor}</>, "طوابق فقط", L + 1.86],
            [<Num at={L + 3.7} to={79} dur={0.8} />, "شقة سكنية", L + 3.7],
          ].map(([n, lab, at], i) => {
            const p = pr(t, at as number, (at as number) + 0.6);
            return (
              <div key={i} style={{ width: 290, padding: "22px 10px", borderRadius: 26, background: "rgba(14,42,32,.78)", border: `1.5px solid ${C.gold}`, textAlign: "center", opacity: p, transform: `perspective(900px) rotateX(${(1 - p) * -80}deg)`, transformOrigin: "50% 0%" }}>
                <div style={{ ...NUMS, fontFamily: SERIF, fontWeight: 700, fontSize: 130, lineHeight: 0.95, color: C.goldL }}>{n as React.ReactNode}</div>
                <div style={{ fontFamily: AR_HEAD, fontWeight: 700, fontSize: 36, color: C.ivory, marginTop: 6 }}>{lab as string}</div>
              </div>
            );
          })}
        </div>
        <div style={{ fontFamily: AR_BODY, fontWeight: 700, fontSize: 34, color: C.mute, direction: "rtl", marginTop: 14, opacity: pr(t, L + 4.3, L + 4.9) }}>+ 9 محلات تجارية · مساحة البناء 11,000 م²</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const A_Types: React.FC = () => {
  const t = useT();
  return (
    <AbsoluteFill>
      <SketchReveal p={pr(t, 0.15, 1.6, inOut)} len={3.6} />
      <Shade top={0.45} bottom={0.92} mid={42} />
      <AbsoluteFill style={{ padding: "0 70px", paddingTop: 250, alignItems: "flex-end" }}>
        <Label at={0.1} text="خيارات الشقق" color={C.forest} />
      </AbsoluteFill>
      <AbsoluteFill style={{ padding: "0 70px", justifyContent: "flex-end", paddingBottom: 270, alignItems: "flex-end", gap: 16 }}>
        <div style={{ display: "flex", gap: 12, direction: "rtl", flexWrap: "wrap", justifyContent: "flex-start", maxWidth: 940 }}>
          {["2+1", "2+1 دوبلكس", "3+1"].map((x, i) => (
            <Chip key={x} at={0.6 + i * 0.35} text={x} />
          ))}
        </div>
        <ArT at={1.7} size={62} color={C.ivory} font={AR_HEAD}>أسقف مرتفعة · بلكونات واسعة</ArT>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const A_Amen: React.FC = () => {
  const L = 0.2;
  return (
    <AbsoluteFill>
      <Pic src="firepit.jpg" len={5} z={[1.1, 1.22]} ox={[45, 55]} ry={[-4, 4]} />
      <Shade top={0.5} bottom={0.94} mid={36} />
      <AbsoluteFill style={{ padding: "0 70px", paddingTop: 250, alignItems: "flex-end" }}>
        <Label at={0.1} text="خدمات متكاملة" />
      </AbsoluteFill>
      <AbsoluteFill style={{ padding: "0 70px", justifyContent: "flex-end", paddingBottom: 260, alignItems: "flex-end", gap: 16 }}>
        <Chip at={L} icon="gym" text="جيم وفيتنس" />
        <Chip at={L + 1.0} icon="sauna" text="ساونا" />
        <Chip at={L + 1.62} icon="steam" text="غرفة بخار" />
        <Chip at={L + 3.24} icon="hammam" text="حمام تركي" />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const LOC_ITEMS: [string, string, string, number][] = [
  ["metro", "مترو كايا شهير M3", "3 كم", 0.1],
  ["hosp", "مستشفى تشام وساكورا", "10–15 د", 4.3],
  ["bag", "Metroway · Kayaşehir Mall", "10 د", 4.55],
  ["bag", "Mall of Istanbul", "15–20 د", 4.8],
  ["plane", "مطار إسطنبول", "20–30 د", 5.05],
];
const A_Loc: React.FC = () => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Vid src="d_site.mp4" rate={0.93} z={[1.0, 1.08]} len={6.6} />
      <Shade top={0.5} bottom={0.95} mid={34} />
      <AbsoluteFill style={{ padding: "0 70px", paddingTop: 250, alignItems: "flex-end" }}>
        <Label at={0.1} text="موقع استراتيجي" />
      </AbsoluteFill>
      <AbsoluteFill style={{ padding: "0 64px", justifyContent: "flex-end", paddingBottom: 250, gap: 12 }}>
        {LOC_ITEMS.map(([ic, name, d, at]) => {
          const p = pr(t, at, at + 0.5);
          return (
            <div key={name} style={{ display: "flex", alignItems: "center", gap: 18, direction: "rtl", padding: "14px 22px", borderRadius: 18, background: "rgba(14,42,32,.78)", borderRight: `4px solid ${C.gold}`, opacity: p, transform: `translateX(${(1 - p) * 80}px)` }}>
              <Icon n={ic} size={44} color={C.goldL} sw={1.8} />
              <span style={{ flex: 1, fontFamily: AR_HEAD, fontWeight: 600, fontSize: 38, color: C.ivory }}>{name}</span>
              <span style={{ fontFamily: AR_HEAD, fontWeight: 700, fontSize: 40, color: C.goldL }}>{d}</span>
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const A_Invest: React.FC = () => {
  const t = useT();
  const ring = pr(t, 0.1, 1.2, Easing.out(Easing.cubic));
  return (
    <AbsoluteFill>
      <Pic src="balcony.jpg" len={3.5} z={[1.12, 1.22]} ox={[60, 52]} />
      <Shade top={0.5} bottom={0.95} mid={34} />
      <AbsoluteFill style={{ justifyContent: "flex-end", paddingBottom: 260, alignItems: "center", gap: 26 }}>
        <div style={{ display: "flex", gap: 30, direction: "rtl" }}>
          <div style={{ width: 400, padding: "26px 10px", borderRadius: 28, background: "rgba(14,42,32,.8)", border: `1.5px solid ${C.gold}`, textAlign: "center" }}>
            <svg width={150} height={150} viewBox="0 0 100 100">
              <circle cx={50} cy={50} r={42} fill="none" stroke="rgba(231,207,155,.25)" strokeWidth={6} />
              <circle cx={50} cy={50} r={42} fill="none" stroke={C.goldL} strokeWidth={6} strokeLinecap="round" strokeDasharray={`${ring * 264} 264`} transform="rotate(-90 50 50)" />
              <text x={50} y={60} textAnchor="middle" style={NUMS} fontFamily={SERIF} fontWeight={700} fontSize={34} fill={C.ivory}>{Math.round(36 * ring)}</text>
            </svg>
            <div style={{ fontFamily: AR_HEAD, fontWeight: 700, fontSize: 38, color: C.ivory, direction: "rtl" }}>شهراً تقسيط</div>
          </div>
          <div style={{ width: 400, padding: "26px 10px", borderRadius: 28, background: "rgba(14,42,32,.8)", border: `1.5px solid ${C.gold}`, textAlign: "center", opacity: pr(t, 0.4, 0.9) }}>
            <div style={{ ...NUMS, fontFamily: SERIF, fontWeight: 700, fontSize: 92, color: C.goldL, lineHeight: 1.6 }}>2028</div>
            <div style={{ fontFamily: AR_HEAD, fontWeight: 700, fontSize: 38, color: C.ivory, direction: "rtl" }}>التسليم يونيو</div>
          </div>
        </div>
        <ArT at={1.0} size={66} color={C.goldL}>خيار مثالي للسكن والاستثمار</ArT>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const A_COMP: Record<string, React.FC> = { hook: A_Hook, land: A_Land, build: A_Build, types: A_Types, amen: A_Amen, loc: A_Loc, invest: A_Invest, end: () => <EndCard /> };

export const KayaVO: React.FC = () => {
  const total = TA.total;
  const end = TA.SC.end.from;
  return (
    <AbsoluteFill style={{ background: C.forest }}>
      {A_DEF.map((d) => {
        const S = A_COMP[d.k];
        const sc = TA.SC[d.k];
        return (
          <Sequence key={d.k} from={sc.from} durationInFrames={sc.dur + (sc.next ? OVER : 0)} name={d.k}>
            <Stage info={sc}><S /></Stage>
          </Sequence>
        );
      })}
      <Finish />
      <Corner until={end + 6} />
      {VO_A.map(([k, f, lead]) => (
        <Sequence key={`vo-${k}`} from={TA.SC[k].from + s(lead)} name={`vo-${k}`}>
          <Audio src={K(`vo/${f}.mp3`)} />
        </Sequence>
      ))}
      {A_DEF.slice(1).map((d) => (
        <Sfx key={`s-${d.k}`} at={TA.SC[d.k].from / FPS - 0.25} n={d.tr === "zoom" || d.tr === "iris" ? "riser" : "whoosh"} v={0.28} />
      ))}
      <Sfx at={TA.SC.land.from / FPS + 0.15 + 5.28} n="impact" v={0.45} />
      <Sfx at={TA.SC.end.from / FPS + 0.2} n="shimmer" v={0.35} />
      <Audio src={K("music_a.mp3")} startFrom={s(14)} volume={(f) => interpolate(f, [0, 15, total - 45, total - 4], [0, 0.16, 0.16, 0], cl)} />
    </AbsoluteFill>
  );
};

/* =========================================================================
   VIDEO B — music only, more cinematic (≤ 40 s), cuts on the beat (112 bpm)
   ========================================================================= */
const BAR = 4 * (60 / 112.35); // 2.136 s
const B_DEF: SceneDef[] = [
  { k: "intro", dur: BAR * 2, tr: "none" },
  { k: "map", dur: BAR * 2.5, tr: "zoom" },
  { k: "rise", dur: BAR * 1.75, tr: "whip" },
  { k: "blue", dur: BAR * 1.75, tr: "cube" },
  { k: "life", dur: BAR * 2, tr: "rise" },
  { k: "inside", dur: BAR * 1.5, tr: "whip" },
  { k: "spa", dur: BAR * 1.5, tr: "zoom" },
  { k: "facts", dur: BAR * 2, tr: "rise" },
  { k: "loc", dur: BAR * 1.5, tr: "whip" },
  { k: "end", dur: 4.4, tr: "iris" },
];
const TB = mkTimeline(B_DEF);
export const KAYA_B_TOTAL = TB.total;

const B_Intro: React.FC = () => {
  const t = useT();
  const letters = "KAYAŞEHİR".split("");
  return (
    <AbsoluteFill>
      <Vid src="d_forest.mp4" rate={1.0} z={[1.3, 1.0]} len={4.3} />
      <AbsoluteFill style={{ background: `rgba(0,0,0,${interpolate(t, [0, 0.6], [1, 0], cl)})` }} />
      <Shade top={0.35} bottom={0.85} mid={44} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 120 }}>
        <div style={{ width: 600 * pr(t, 0.5, 1.6, inOut), height: 2, background: C.goldL, marginBottom: 30 }} />
        <div style={{ display: "flex", perspective: 900 }}>
          {letters.map((ch, i) => {
            const p = pr(t, 0.9 + i * 0.06, 1.6 + i * 0.06);
            return <span key={i} style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 118, letterSpacing: 10, color: C.ivory, display: "inline-block", opacity: p, transform: `translateY(${(1 - p) * 50}px) rotateX(${(1 - p) * -90}deg)`, textShadow: "0 6px 30px rgba(0,0,0,.5)" }}>{ch}</span>;
          })}
        </div>
        <ArT at={2.1} size={72} color={C.goldL} style={{ marginTop: 12, textAlign: "center" }}>فخامة السكن وسط الطبيعة</ArT>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const B_Map: React.FC = () => {
  const t = useT();
  return (
    <AbsoluteFill>
      <SiteMap road={pr(t, 0.2, 1.3, inOut)} park={pr(t, 1.1, 1.8)} parcel={pr(t, 2.0, 3.1, inOut)} count={pr(t, 3.0, 3.5)} countAt={3.05} zoom={[1.0, 1.22]} len={5.4} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(14,42,32,.65) 0%, rgba(14,42,32,0) 18%)" }} />
    </AbsoluteFill>
  );
};

const B_Rise: React.FC = () => {
  const t = useT();
  return (
    <AbsoluteFill>
      <RiseReveal p={pr(t, 0.05, 1.9, inOut)} len={3.8} />
      <Shade top={0.4} bottom={0.85} mid={46} />
      <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 300 }}>
        <ArT at={1.6} size={80} color={C.ivory}>4 مبانٍ · 5 طوابق</ArT>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const B_Blue: React.FC = () => {
  const t = useT();
  return (
    <AbsoluteFill>
      <BlueprintReveal p={pr(t, 0.2, 2.6, inOut)} len={3.8} />
      <Shade top={0.35} bottom={0.88} mid={50} />
      <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 300 }}>
        <ArT at={2.3} size={74} color={C.goldL}>79 شقة · 9 محلات</ArT>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** rotating 3D prism of lifestyle renders, one face per beat */
const B_Life: React.FC = () => {
  const t = useT();
  const faces = ["garden.jpg", "kids.jpg", "pergola.jpg", "court.jpg"];
  const beat = 60 / 112.35;
  let turn = 0;
  for (let i = 1; i < faces.length; i++) turn += pr(t, i * beat * 2 - 0.2, i * beat * 2 + 0.25, inOut);
  const D = 470;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 45%, ${C.pine}, ${C.forest} 70%)` }}>
      <AbsoluteFill style={{ perspective: 1600, alignItems: "center", justifyContent: "center", paddingBottom: 80 }}>
        <div style={{ position: "relative", width: 940, height: 1240, transformStyle: "preserve-3d", transform: `translateZ(${-D}px) rotateX(-5deg) rotateY(${-turn * 90 + Math.sin(t * 1.2) * 4}deg)` }}>
          {faces.map((f, i) => (Math.abs(turn - i) < 1.2 ? (
            <div key={f} style={{ position: "absolute", inset: 0, transform: `rotateY(${i * 90}deg) translateZ(${D}px)`, borderRadius: 34, overflow: "hidden", border: `3px solid ${C.goldL}`, boxShadow: "0 50px 100px rgba(0,0,0,.5)", backfaceVisibility: "hidden" }}>
              <Img src={A(f)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: Grade, transform: `scale(${1.05 + 0.03 * Math.sin(t)})` }} />
            </div>
          ) : null))}
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 220 }}>
        <ArT at={0.4} size={64} color={C.ivory}>مساحات خضراء وأجواء عائلية</ArT>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const B_Inside: React.FC = () => {
  const t = useT();
  return (
    <AbsoluteFill>
      <SketchReveal p={pr(t, 0.1, 1.5, inOut)} len={3.3} />
      <Shade top={0.3} bottom={0.88} mid={52} />
      <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 300, gap: 14 }}>
        <div style={{ display: "flex", gap: 14, direction: "rtl" }}>
          {["2+1", "2+1 دوبلكس", "3+1"].map((x, i) => <Chip key={x} at={1.2 + i * 0.27} text={x} />)}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const B_Spa: React.FC = () => {
  const t = useT();
  const beat = 60 / 112.35;
  const words = ["جيم", "ساونا", "غرفة بخار", "حمام تركي"];
  const step = beat * 1.5;
  return (
    <AbsoluteFill>
      {/* one continuous slow camera move — no hard cuts */}
      <Pic src="firepit.jpg" t0={0} len={3.4} z={[1.12, 1.3]} ox={[38, 56]} dim={0.15} />
      <AbsoluteFill style={{ background: "rgba(14,42,32,.35)" }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ position: "relative", width: W, height: 260 }}>
          {words.map((w, i) => {
            const a = i * step;
            const pin = pr(t, a, a + 0.3);
            const pout = i < words.length - 1 ? pr(t, a + step - 0.15, a + step + 0.15) : 0;
            const o = pin * (1 - pout);
            if (o <= 0) return null;
            return (
              <div key={w} style={{ position: "absolute", left: 0, right: 0, top: 0, textAlign: "center", fontFamily: AR_HEAD, fontWeight: 700, fontSize: 150, color: C.ivory, direction: "rtl", opacity: o, transform: `translateY(${(1 - pin) * 40 - pout * 40}px)`, textShadow: "0 10px 40px rgba(0,0,0,.6)" }}>{w}</div>
            );
          })}
        </div>
        <div style={{ width: 200, height: 2, background: C.goldL, marginTop: 10 }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const B_Facts: React.FC = () => {
  const t = useT();
  const rows: [string, string][] = [["8,000 m²", "مساحة الأرض"], ["36 شهراً", "تقسيط مرن"], ["يونيو 2028", "موعد التسليم"]];
  return (
    <AbsoluteFill>
      <Pic src="aerial.jpg" len={4.4} z={[1.3, 1.15]} ox={[62, 58]} ry={[6, -6]} dim={0.35} />
      <AbsoluteFill style={{ background: "rgba(14,42,32,.55)" }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: 34 }}>
        {rows.map(([big, small], i) => {
          const at = 0.15 + i * (60 / 112.35) * 2;
          const p = pr(t, at, at + 0.45);
          return (
            <div key={big} style={{ textAlign: "center", opacity: p, transform: `perspective(900px) rotateX(${(1 - p) * -90}deg)`, direction: "rtl" }}>
              <div style={{ fontFamily: big.includes("m²") ? SERIF : AR_HEAD, ...NUMS, fontWeight: 700, fontSize: 104, color: C.goldL, lineHeight: 1.1, textShadow: "0 8px 30px rgba(0,0,0,.5)", direction: big.includes("m²") ? "ltr" : "rtl" }}>{big}</div>
              <div style={{ fontFamily: AR_BODY, fontWeight: 700, fontSize: 38, color: C.ivory }}>{small}</div>
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const B_Loc: React.FC = () => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Vid src="d_hills.mp4" rate={1.1} z={[1.0, 1.1]} len={3.3} />
      <Shade top={0.45} bottom={0.9} mid={40} />
      <AbsoluteFill style={{ justifyContent: "flex-end", padding: "0 64px", paddingBottom: 280, gap: 12 }}>
        {LOC_ITEMS.filter((_, i) => i !== 2).map(([ic, name, d], i) => {
          const p = pr(t, 0.2 + i * 0.25, 0.65 + i * 0.25);
          return (
            <div key={name} style={{ display: "flex", alignItems: "center", gap: 18, direction: "rtl", padding: "12px 22px", borderRadius: 18, background: "rgba(14,42,32,.78)", borderRight: `4px solid ${C.gold}`, opacity: p, transform: `translateX(${(1 - p) * 80}px)` }}>
              <Icon n={ic} size={40} color={C.goldL} sw={1.8} />
              <span style={{ flex: 1, fontFamily: AR_HEAD, fontWeight: 600, fontSize: 36, color: C.ivory }}>{name}</span>
              <span style={{ fontFamily: AR_HEAD, fontWeight: 700, fontSize: 38, color: C.goldL }}>{d}</span>
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const B_COMP: Record<string, React.FC> = { intro: B_Intro, map: B_Map, rise: B_Rise, blue: B_Blue, life: B_Life, inside: B_Inside, spa: B_Spa, facts: B_Facts, loc: B_Loc, end: () => <EndCard /> };

export const KayaMusic: React.FC = () => {
  const total = TB.total;
  const end = TB.SC.end.from;
  return (
    <AbsoluteFill style={{ background: C.forest }}>
      {B_DEF.map((d) => {
        const S = B_COMP[d.k];
        const sc = TB.SC[d.k];
        return (
          <Sequence key={d.k} from={sc.from} durationInFrames={sc.dur + (sc.next ? OVER : 0)} name={d.k}>
            <Stage info={sc}><S /></Stage>
          </Sequence>
        );
      })}
      <Finish />
      <Corner until={end + 6} />
      <Sfx at={0.2} n="riser" v={0.35} />
      {B_DEF.slice(1).map((d) => (
        <Sfx key={`s-${d.k}`} at={TB.SC[d.k].from / FPS - 0.25} n={d.tr === "zoom" || d.tr === "iris" ? "riser" : "whoosh"} v={0.4} />
      ))}
      <Sfx at={TB.SC.map.from / FPS + 3.05} n="impact" v={0.6} />
      <Sfx at={TB.SC.rise.from / FPS + 1.6} n="impact" v={0.45} />
      <Sfx at={TB.SC.end.from / FPS + 0.2} n="shimmer" v={0.45} />
      <Audio src={K("music_b.mp3")} volume={(f) => interpolate(f, [0, 12, total - 40, total - 3], [0, 0.55, 0.55, 0], cl)} />
    </AbsoluteFill>
  );
};
