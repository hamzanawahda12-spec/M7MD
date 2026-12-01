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
import { loadFont as loadBebas } from "@remotion/google-fonts/BebasNeue";
import { loadFont as loadSource } from "@remotion/google-fonts/SourceSans3";

const { fontFamily: DISP } = loadBebas("normal", { weights: ["400"], subsets: ["latin", "latin-ext"] });
const { fontFamily: SANS } = loadSource("normal", { weights: ["400", "600", "700", "800", "900"], subsets: ["latin", "latin-ext"] });

const FPS = 30;
const s = (x: number) => Math.round(x * FPS);
const A = (n: string) => staticFile(`kumburgaz/a/${n}`);
const K = (n: string) => staticFile(`kumburgaz/${n}`);

/* ------------------------------------------------------------------ tokens */
const C = {
  deep: "#06283D",
  sea: "#0C4A6E",
  sky: "#0EA5E9",
  aqua: "#38BDF8",
  foam: "#F0F9FF",
  sun: "#FB923C",
  sunset: "#EA580C",
  sand: "#F5E6C8",
};
const PHONE = "+90 534 878 42 22";

/* -------------------------------------------- timeline from measured VO */
type Line = [key: string, lead: number, dur: number, file: string];
const LINES: Line[] = [
  ["hook", 0.4, 5.32, "l1"],
  ["view", 0.3, 4.19, "l2"],
  ["specs", 0.3, 4.96, "l3"],
  ["inside", 0.3, 4.64, "l4"],
  ["ready", 0.3, 3.3, "l5"],
  ["beach", 0.3, 3.6, "l6"],
  ["secure", 0.3, 4.77, "l7"],
  ["near", 0.3, 5.9, "l8"],
  ["ideal", 0.3, 3.0, "l9"],
  ["end", 0.3, 4.8, "l10"],
];
const TAIL = 0.3;
const OVER = 12;
const SC: Record<string, { from: number; dur: number; lead: number; file: string }> = {};
let acc = 0;
for (const [k, lead, dur, file] of LINES) {
  const len = lead + dur + TAIL + (k === "end" ? 3.2 : 0);
  SC[k] = { from: s(acc), dur: s(len), lead, file };
  acc += len;
}
export const KUMBURGAZ_TOTAL = s(acc);

const ease = Easing.bezier(0.16, 1, 0.3, 1);
const inOut = Easing.bezier(0.7, 0, 0.3, 1);
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const pr = (t: number, a: number, b: number, e = ease) => interpolate(t, [a, b], [0, 1], { ...cl, easing: e });
const useT = () => useCurrentFrame() / FPS;

/* ------------------------------------------------------------------ icons */
const ICONS: Record<string, React.ReactNode> = {
  wave: <path d="M2 10c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M2 16c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2" />,
  sofa: <><path d="M4 11V8a2 2 0 012-2h12a2 2 0 012 2v3" /><path d="M2 12a2 2 0 014 0v2h12v-2a2 2 0 014 0v5H2z" /></>,
  kitchen: <><rect x="4" y="4" width="16" height="16" rx="2" /><circle cx="9" cy="9" r="2" /><circle cx="15" cy="9" r="2" /><path d="M7 15h10" /></>,
  shower: <><path d="M5 21V7a4 4 0 018 0" /><path d="M10 10h6" /><path d="M11 13v1M13 14v1M15 13v1M12 17v1M14 17v1" /></>,
  flame: <path d="M12 2c1 4 6 6 6 12a6 6 0 01-12 0c0-3 2-5 3-7 0 2 1 3 2 3 0-3 0-5 1-8z" />,
  key: <><circle cx="8" cy="8" r="4.5" /><path d="M11.2 11.2L20 20M16 16l2.5-2.5M18 18l2-2" /></>,
  door: <><path d="M5 21V3h11v18M3 21h18" /><circle cx="13" cy="12" r="1" /></>,
  shield: <><path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z" /><path d="M8.5 12l2.5 2.5 4.5-5" /></>,
  cam: <><rect x="2" y="7" width="14" height="10" rx="2" /><path d="M16 11l6-3v8l-6-3" /></>,
  park: <><rect x="3" y="3" width="18" height="18" rx="4" /><path d="M9 17V7h4a3 3 0 010 6H9" /></>,
  bolt: <path d="M13 2L4 14h7l-1 8 9-12h-7z" />,
  cart: <><path d="M3 4h2l2.5 11h11L21 8H6.5" /><circle cx="9" cy="19" r="1.5" /><circle cx="17" cy="19" r="1.5" /></>,
  plus: <><rect x="3" y="3" width="18" height="18" rx="4" /><path d="M12 7v10M7 12h10" /></>,
  fork: <><path d="M7 2v8a2 2 0 002 2v10M5 2v6M9 2v6" /><path d="M17 22V2c-2 2-3 5-3 8h3" /></>,
  bus: <><rect x="4" y="3" width="16" height="15" rx="3" /><path d="M4 11h16M8 21v-3M16 21v-3" /><circle cx="8" cy="14.5" r="1" /><circle cx="16" cy="14.5" r="1" /></>,
  sun: <><circle cx="12" cy="12" r="4.5" /><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" /></>,
  leaf: <><path d="M5 19c0-9 5-14 15-15-1 10-6 15-15 15z" /><path d="M5 19l8-8" /></>,
  umbrella: <><path d="M3 12a9 9 0 0118 0z" /><path d="M12 12v7a2 2 0 004 0" /></>,
  phone: <path d="M5 3h4l2 5-2.5 1.5a11 11 0 006 6L16 13l5 2v4a2 2 0 01-2 2A16 16 0 013 5a2 2 0 012-2z" />,
  pin: <><path d="M12 22s7-7 7-12a7 7 0 00-14 0c0 5 7 12 7 12z" /><circle cx="12" cy="10" r="2.5" /></>,
};
const Icon: React.FC<{ n: string; size?: number; color?: string; sw?: number }> = ({ n, size = 44, color = C.foam, sw = 2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
    {ICONS[n]}
  </svg>
);

/* ------------------------------------------------------------------ media */
const Photo: React.FC<{ src: string; t0?: number; len?: number; z?: [number, number]; x?: [number, number]; y?: [number, number]; pos?: string; dim?: number; sat?: number }> = ({
  src, t0 = 0, len = 6, z = [1.08, 1.2], x = [0, 0], y = [0, 0], pos = "50% 50%", dim = 0, sat = 1.12,
}) => {
  const t = useT();
  const p = pr(t, t0, t0 + len, Easing.linear);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: C.deep }}>
      <Img
        src={src}
        style={{
          width: "100%", height: "100%", objectFit: "cover", objectPosition: pos,
          transform: `translate(${interpolate(p, [0, 1], x)}px, ${interpolate(p, [0, 1], y)}px) scale(${interpolate(p, [0, 1], z)})`,
          filter: `contrast(1.08) saturate(${sat}) brightness(${1.04 - dim})`,
        }}
      />
    </AbsoluteFill>
  );
};

const Vid: React.FC<{ src: string; rate?: number; z?: [number, number]; len?: number }> = ({ src, rate = 1, z = [1, 1.06], len = 6 }) => {
  const t = useT();
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: C.deep }}>
      <OffthreadVideo src={src} muted playbackRate={rate} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${interpolate(t, [0, len], z, cl)})`, filter: "contrast(1.06) saturate(1.12)" }} />
    </AbsoluteFill>
  );
};

/** in-scene cuts: a wave-edged wipe sweeps across */
const Shots: React.FC<{ cuts: number[]; children: React.ReactNode[] }> = ({ cuts, children }) => {
  const t = useT();
  return (
    <AbsoluteFill style={{ zIndex: 0 }}>
      {children.map((c, i) => {
        const a = i === 0 ? -1 : cuts[i - 1];
        const b = i < cuts.length ? cuts[i] : 999;
        if (t < a - 0.01 || t > b + 0.45) return null;
        const p = i === 0 ? 1 : pr(t, a, a + 0.45, inOut);
        return (
          <AbsoluteFill key={i} style={{ zIndex: i, clipPath: i === 0 || p >= 1 ? undefined : wavePoly(p, "x", t * 6) }}>
            <AbsoluteFill style={{ transform: `scale(${1 + (1 - p) * 0.15})` }}>{c}</AbsoluteFill>
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};

/* sine-edged clip polygon. axis "y": water rises from bottom; "x": sweeps from right */
const wavePoly = (p: number, axis: "x" | "y", phase: number) => {
  const N = 28;
  const pts: string[] = [];
  const amp = 3.2 * Math.sin(Math.PI * p) + 0.01;
  if (axis === "y") {
    const base = 100 - p * 112;
    pts.push("0% 100%", "100% 100%");
    for (let i = N; i >= 0; i--) {
      const x = (i / N) * 100;
      pts.push(`${x}% ${base + amp * Math.sin(i * 0.65 + phase)}%`);
    }
  } else {
    const base = 100 - p * 112;
    pts.push("100% 0%", "100% 100%");
    for (let i = N; i >= 0; i--) {
      const y = (i / N) * 100;
      pts.push(`${base + amp * 1.6 * Math.sin(i * 0.7 + phase)}% ${y}%`);
    }
  }
  return `polygon(${pts.join(",")})`;
};

/* ------------------------------------------------------------ text bits */
const Shade: React.FC<{ top?: number; bottom?: number }> = ({ top = 0.55, bottom = 0.9 }) => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(6,40,61,${top}) 0%, rgba(6,40,61,0) 24%, rgba(6,40,61,0) 44%, rgba(6,40,61,${bottom * 0.75}) 66%, rgba(6,40,61,${bottom}) 100%)` }} />
);

const Rise: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, children, style }) => {
  const t = useT();
  const p = pr(t, at, at + 0.65);
  return (
    <div style={{ overflow: "hidden", paddingTop: 6, ...style }}>
      <div style={{ transform: `translateY(${(1 - p) * 110}%)`, opacity: p > 0 ? 1 : 0 }}>{children}</div>
    </div>
  );
};

const Big: React.FC<{ at: number; children: React.ReactNode; size?: number; color?: string; style?: React.CSSProperties }> = ({ at, children, size = 190, color = C.foam, style }) => (
  <Rise at={at} style={style}>
    <div style={{ fontFamily: DISP, fontSize: size, lineHeight: 0.92, color, letterSpacing: 2, textShadow: "0 8px 34px rgba(0,0,0,.4)" }}>{children}</div>
  </Rise>
);

const Tag: React.FC<{ at: number; text: string; color?: string; ink?: string }> = ({ at, text, color = C.sun, ink = C.deep }) => {
  const f = useCurrentFrame();
  const sp = spring({ frame: f - s(at), fps: FPS, config: { damping: 12, stiffness: 160, mass: 0.8 } });
  return (
    <div style={{ display: "inline-block", padding: "8px 26px", borderRadius: 12, background: color, color: ink, fontFamily: SANS, fontWeight: 900, fontSize: 40, letterSpacing: 6, transform: `scale(${sp}) rotate(${(1 - sp) * -12}deg)`, transformOrigin: "left center" }}>{text}</div>
  );
};

const Chip: React.FC<{ at: number; icon: string; text: string; sub?: string; accent?: string }> = ({ at, icon, text, sub, accent = C.aqua }) => {
  const f = useCurrentFrame();
  const sp = spring({ frame: f - s(at), fps: FPS, config: { damping: 14, stiffness: 170, mass: 0.7 } });
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 22, padding: "16px 34px 16px 16px", borderRadius: 26, background: "rgba(240,249,255,.94)", boxShadow: "0 16px 40px rgba(6,40,61,.35)", opacity: Math.min(1, sp * 1.6), transform: `translateY(${(1 - sp) * 70}px) rotate(${(1 - sp) * 4}deg)`, alignSelf: "flex-start" }}>
      <div style={{ width: 70, height: 70, borderRadius: 20, background: accent, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Icon n={icon} size={42} color={C.deep} sw={2.2} />
      </div>
      <div>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 46, color: C.deep, lineHeight: 1.05 }}>{text}</div>
        {sub && <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 30, color: C.sea }}>{sub}</div>}
      </div>
    </div>
  );
};

/** animated SVG sea waves (layered) */
const Waves: React.FC<{ h?: number; opacity?: number; colors?: string[] }> = ({ h = 260, opacity = 1, colors = [C.sky, C.sea, C.deep] }) => {
  const t = useT();
  return (
    <svg width={1080} height={h} viewBox={`0 0 1080 ${h}`} style={{ position: "absolute", left: 0, bottom: 0, opacity }}>
      {colors.map((col, k) => {
        const amp = 22 - k * 4;
        const yb = 40 + k * 55;
        const ph = t * (1.6 + k * 0.5) + k;
        let d = `M0 ${h} L0 ${yb}`;
        for (let x = 0; x <= 1080; x += 30) d += ` L${x} ${yb + amp * Math.sin(x / 120 + ph)}`;
        d += ` L1080 ${h} Z`;
        return <path key={k} d={d} fill={col} opacity={0.85 - k * 0.05} />;
      })}
    </svg>
  );
};

/* ------------------------------------------------------- transitions */
type Tr = "none" | "tide" | "postcard" | "sunIris" | "flipX" | "blinds" | "slide";
const TR: Record<string, Tr> = {
  hook: "none", view: "tide", specs: "postcard", inside: "slide", ready: "flipX", beach: "sunIris",
  secure: "blinds", near: "tide", ideal: "postcard", end: "sunIris",
};

const Enter: React.FC<{ type: Tr; children: React.ReactNode }> = ({ type, children }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [0, OVER], [0, 1], { ...cl, easing: inOut });
  if (type === "none" || p >= 1) return <AbsoluteFill>{children}</AbsoluteFill>;
  if (type === "tide") {
    // the sea rises from below and leaves the new scene behind
    return (
      <AbsoluteFill>
        <AbsoluteFill style={{ clipPath: wavePoly(p, "y", f * 0.5) }}>{children}</AbsoluteFill>
      </AbsoluteFill>
    );
  }
  if (type === "postcard") {
    // incoming scene flies in as a tilted postcard and expands to full frame
    const r = (1 - p) * -14;
    const sc = 0.45 + 0.55 * p;
    return (
      <AbsoluteFill style={{ transform: `translateY(${(1 - p) * 900}px) rotate(${r}deg) scale(${sc})`, borderRadius: 40 * (1 - p), overflow: "hidden", boxShadow: `0 40px 80px rgba(0,0,0,${0.5 * (1 - p)})`, outline: `${18 * (1 - p)}px solid ${C.foam}` }}>
        {children}
      </AbsoluteFill>
    );
  }
  if (type === "sunIris") {
    const r = p * 125;
    return (
      <AbsoluteFill>
        <AbsoluteFill style={{ clipPath: `circle(${r}% at 50% 38%)` }}>{children}</AbsoluteFill>
        <div style={{ position: "absolute", left: "50%", top: "38%", width: r * 44, height: r * 44, transform: "translate(-50%,-50%)", borderRadius: "50%", border: `16px solid ${C.sun}`, boxShadow: `0 0 60px ${C.sun}`, opacity: 1 - p }} />
      </AbsoluteFill>
    );
  }
  if (type === "flipX") {
    return (
      <AbsoluteFill style={{ perspective: 1800 }}>
        <AbsoluteFill style={{ transform: `rotateX(${(1 - p) * -95}deg)`, transformOrigin: "50% 0%", opacity: Math.min(1, p * 3) }}>{children}</AbsoluteFill>
      </AbsoluteFill>
    );
  }
  if (type === "slide") {
    return (
      <AbsoluteFill style={{ transform: `translateX(${(1 - p) * 1080}px) skewX(${(1 - p) * -8}deg)`, filter: `blur(${(1 - p) * 14}px)`, boxShadow: "-30px 0 60px rgba(0,0,0,.4)" }}>
        {children}
      </AbsoluteFill>
    );
  }
  // blinds — horizontal slats like a beach-house shutter
  const N = 9;
  return (
    <AbsoluteFill>
      {Array.from({ length: N }).map((_, i) => {
        const q = interpolate(f, [i * 0.7, i * 0.7 + 6], [0, 1], { ...cl, easing: inOut });
        const top = (i / N) * 100;
        const h = 100 / N;
        return (
          <AbsoluteFill key={i} style={{ clipPath: `inset(${top}% 0 ${100 - top - h * q}% 0)` }}>
            {children}
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};

/* ================================================================ SCENES */

/** 1 — HOOK */
const Hook: React.FC = () => {
  const t = useT();
  const L = SC.hook.lead;
  const word = "KUMBURGAZ".split("");
  const dist = Math.round(interpolate(t, [L + 1.86, L + 2.6], [100, 0], { ...cl, easing: Easing.out(Easing.cubic) }));
  const d0 = pr(t, L + 1.8, L + 2.2);
  return (
    <AbsoluteFill>
      <Photo src={A("k5.jpg")} len={6.3} z={[1.3, 1.08]} y={[-80, 0]} pos="50% 60%" />
      <Shade top={0.45} bottom={0.95} />
      <AbsoluteFill style={{ padding: "0 64px", justifyContent: "flex-end", paddingBottom: 300 }}>
        <Rise at={L}><div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 40, letterSpacing: 12, color: C.aqua }}>DENİZ SİTESİ · BÜYÜKÇEKMECE</div></Rise>
        <div style={{ display: "flex", marginTop: 4 }}>
          {word.map((ch, i) => {
            const p = pr(t, L + 0.1 + i * 0.05, L + 0.7 + i * 0.05);
            return (
              <span key={i} style={{ fontFamily: DISP, fontSize: 222, lineHeight: 0.95, color: C.foam, display: "inline-block", opacity: p, transform: `translateY(${(1 - p) * 120}px) rotate(${(1 - p) * (i % 2 ? 14 : -14)}deg)`, textShadow: "0 10px 40px rgba(0,0,0,.45)" }}>
                {ch}
              </span>
            );
          })}
        </div>
        {/* DENİZE 0 m */}
        <div style={{ display: "flex", alignItems: "center", gap: 24, marginTop: 18, opacity: d0, transform: `translateX(${(1 - d0) * -80}px)` }}>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 48, color: C.foam, letterSpacing: 4 }}>DENİZE</div>
          <div style={{ fontFamily: DISP, fontSize: 150, color: C.sun, lineHeight: 0.9, minWidth: 210, textShadow: `0 0 40px rgba(251,146,60,.6)` }}>{dist} M</div>
          <Icon n="wave" size={80} color={C.aqua} sw={2.4} />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 22, marginTop: 22 }}>
          <Rise at={L + 2.92}><div style={{ fontFamily: DISP, fontSize: 130, color: C.foam, lineHeight: 0.9 }}>EŞYALI 1+1</div></Rise>
          <div style={{ marginLeft: 10 }}><Tag at={L + 3.79} text="KİRALIK" /></div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 2 — VIEW: through the window to the Marmara */
const View: React.FC = () => {
  const L = SC.view.lead;
  return (
    <AbsoluteFill>
      <Vid src={K("v_window.mp4")} rate={1.25} z={[1.0, 1.05]} len={5} />
      <Shade top={0.5} bottom={0.88} />
      <AbsoluteFill style={{ padding: "0 64px", justifyContent: "flex-end", paddingBottom: 290 }}>
        <Rise at={L}><div style={{ display: "flex", alignItems: "center", gap: 14 }}><Icon n="pin" size={50} color={C.sun} /><span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 44, letterSpacing: 6, color: C.foam }}>BÜYÜKÇEKMECE · GÖZDE KONUM</span></div></Rise>
        <Big at={L + 2.17} size={250} color={C.foam}>MARMARA</Big>
        <Big at={L + 2.45} size={110} color={C.aqua}>DENİZİ MANZARASI</Big>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 3 — SPECS: m² + orientation compass */
const Specs: React.FC = () => {
  const t = useT();
  const L = SC.specs.lead;
  const needle = interpolate(t, [L + 2.5, L + 3.4], [-200, 135], { ...cl, easing: Easing.out(Easing.back(1.6)) });
  const comp = pr(t, L + 2.4, L + 2.9);
  return (
    <AbsoluteFill>
      <Shots cuts={[L + 3.75]}>
        <Photo src={A("k7.jpg")} len={4.5} z={[1.05, 1.18]} pos="60% 50%" />
        <Photo src={A("k8.jpg")} t0={L + 3.7} len={2} z={[1.15, 1.05]} />
      </Shots>
      <Shade top={0.5} bottom={0.92} />
      <AbsoluteFill style={{ padding: "0 64px", justifyContent: "flex-end", paddingBottom: 280 }}>
        <div style={{ display: "flex", gap: 26 }}>
          {[["NET", 35, 0], ["BRÜT", 50, 1.07]].map(([lab, n, at]) => {
            const p = pr(t, L + (at as number), L + (at as number) + 0.6);
            const v = Math.round((n as number) * pr(t, L + (at as number), L + (at as number) + 0.8, Easing.out(Easing.cubic)));
            return (
              <div key={lab as string} style={{ flex: 1, padding: "20px 28px", borderRadius: 30, background: "rgba(240,249,255,.95)", opacity: p, transform: `translateY(${(1 - p) * 80}px)` }}>
                <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, letterSpacing: 6, color: C.sky }}>{lab as string}</div>
                <div style={{ fontFamily: DISP, fontSize: 170, lineHeight: 0.9, color: C.deep }}>{v}<span style={{ fontSize: 80 }}> M²</span></div>
              </div>
            );
          })}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 30, marginTop: 30, opacity: comp }}>
          <svg width={180} height={180} viewBox="0 0 100 100">
            <circle cx={50} cy={50} r={46} fill="rgba(6,40,61,.75)" stroke={C.foam} strokeWidth={2.5} />
            {["K", "D", "G", "B"].map((l, i) => (
              <text key={l} x={50 + 34 * Math.sin((i * Math.PI) / 2)} y={50 - 34 * Math.cos((i * Math.PI) / 2) + 5} fill={C.foam} fontSize={13} fontFamily={SANS} fontWeight={800} textAnchor="middle">{l}</text>
            ))}
            <g transform={`rotate(${needle} 50 50)`}>
              <path d="M50 14 L57 50 L50 56 L43 50 Z" fill={C.sun} />
              <path d="M50 86 L57 50 L50 44 L43 50 Z" fill={C.foam} opacity={0.6} />
            </g>
          </svg>
          <div>
            <Big at={L + 2.55} size={104}>GÜNEYDOĞU</Big>
            <Big at={L + 2.75} size={70} color={C.aqua}>CEPHELİ</Big>
          </div>
        </div>
        <div style={{ marginTop: 20 }}>
          <Tag at={L + 3.81} text="FULL DENİZ MANZARALI" color={C.aqua} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 4 — INSIDE: renovated, open kitchen, shower bathroom */
const Inside: React.FC = () => {
  const t = useT();
  const L = SC.inside.lead;
  const bath = pr(t, L + 3.35, L + 3.8, inOut);
  return (
    <AbsoluteFill>
      <Shots cuts={[L + 2.45]}>
        <Photo src={A("k6.jpg")} len={3} z={[1.06, 1.2]} y={[0, -40]} />
        <Photo src={A("k10.jpg")} t0={L + 2.4} len={3} z={[1.15, 1.05]} pos="40% 50%" />
      </Shots>
      {/* bathroom card (no photo supplied: icon card) */}
      <AbsoluteFill style={{ background: `rgba(6,40,61,${0.55 * bath})` }} />
      <Shade top={0.5} bottom={0.92} />
      <AbsoluteFill style={{ padding: "0 64px", justifyContent: "flex-end", paddingBottom: 280, gap: 18 }}>
        <Big at={L} size={124}>TAMAMEN YENİLENMİŞ</Big>
        <Big at={L + 1.2} size={124} color={C.sun}>& EŞYALI</Big>
        <div style={{ display: "flex", flexDirection: "column", gap: 18, marginTop: 12 }}>
          <Chip at={L + 2.55} icon="kitchen" text="Açık Mutfak" />
          <Chip at={L + 3.41} icon="shower" text="Duşakabinli Banyo" accent={C.sun} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 5 — READY: kombi, empty, move-in now */
const Ready: React.FC = () => {
  const t = useT();
  const L = SC.ready.lead;
  const keyP = pr(t, L + 2.0, L + 2.6);
  return (
    <AbsoluteFill>
      <Photo src={A("k9.jpg")} len={4.2} z={[1.0, 1.35]} y={[0, 60]} />
      <Shade top={0.5} bottom={0.92} />
      <AbsoluteFill style={{ padding: "0 64px", justifyContent: "flex-end", paddingBottom: 280, gap: 18 }}>
        <Chip at={L} icon="flame" text="Doğalgaz Kombi" accent={C.sun} />
        <Chip at={L + 1.43} icon="door" text="Daire Boş" />
        <div style={{ display: "flex", alignItems: "center", gap: 26, marginTop: 20, opacity: keyP }}>
          <div style={{ width: 130, height: 130, borderRadius: 999, background: C.sun, display: "flex", alignItems: "center", justifyContent: "center", transform: `rotate(${(1 - keyP) * -180}deg) scale(${0.5 + 0.5 * keyP})`, boxShadow: "0 0 50px rgba(251,146,60,.6)" }}>
            <Icon n="key" size={80} color={C.deep} sw={2.4} />
          </div>
          <div>
            <Big at={L + 2.0} size={120}>HEMEN</Big>
            <Big at={L + 2.2} size={84} color={C.aqua}>TAŞINMAYA HAZIR</Big>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 6 — BEACH: private sand beach + direct access (dashed path to the sea) */
const Beach: React.FC = () => {
  const t = useT();
  const L = SC.beach.lead;
  const path = pr(t, L + 1.87, L + 3.2, inOut);
  return (
    <AbsoluteFill>
      <Photo src={A("k3.jpg")} len={4.5} z={[1.2, 1.05]} x={[60, -20]} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(6,40,61,.45), rgba(6,40,61,0) 30%, rgba(6,40,61,0) 45%, rgba(6,40,61,.85) 72%)" }} />
      {/* dashed walking path: building → sand → sea */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path d="M700 1060 C 560 1000, 420 960, 300 900 S 160 820, 110 780" fill="none" stroke={C.sun} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - path} />
        {(() => {
          // moving dot along approx path
          const pts = [[700, 1060], [500, 985], [300, 900], [180, 830], [110, 780]];
          const seg = Math.min(pts.length - 2, Math.floor(path * (pts.length - 1)));
          const lt = path * (pts.length - 1) - seg;
          const x = pts[seg][0] + (pts[seg + 1][0] - pts[seg][0]) * lt;
          const y = pts[seg][1] + (pts[seg + 1][1] - pts[seg][1]) * lt;
          return path > 0 ? <g><circle cx={x} cy={y} r={26} fill={C.sun} /><circle cx={x} cy={y} r={26 + 20 * ((t * 2) % 1)} fill="none" stroke={C.sun} strokeWidth={4} opacity={1 - ((t * 2) % 1)} /></g> : null;
        })()}
      </svg>
      <AbsoluteFill style={{ padding: "0 64px", justifyContent: "flex-end", paddingBottom: 280 }}>
        <Rise at={L}><div style={{ display: "flex", alignItems: "center", gap: 16 }}><Icon n="umbrella" size={60} color={C.sun} /><span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 44, letterSpacing: 8, color: C.foam }}>SİTE İMKÂNLARI</span></div></Rise>
        <Big at={L + 0.15} size={190}>ÖZEL KUM</Big>
        <Big at={L + 0.35} size={190} color={C.sand}>PLAJI</Big>
        <div style={{ marginTop: 18 }}><Tag at={L + 1.87} text="SAHİLE DOĞRUDAN ERİŞİM" color={C.aqua} /></div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 7 — SECURITY grid */
const Secure: React.FC = () => {
  const t = useT();
  const L = SC.secure.lead;
  const items: [string, string, string, number][] = [
    ["shield", "24 SAAT", "Güvenlik", 0],
    ["cam", "KAMERA", "Sistemi", 1.64],
    ["park", "AÇIK", "Otopark", 2.86],
    ["bolt", "JENERATÖR", "Yedek Güç", 3.87],
  ];
  return (
    <AbsoluteFill>
      <Photo src={A("k2.jpg")} len={5.5} z={[1.05, 1.2]} pos="50% 60%" />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(6,40,61,.35), rgba(6,40,61,.15) 30%, rgba(6,40,61,.9) 58%)" }} />
      <AbsoluteFill style={{ padding: "0 60px", justifyContent: "flex-end", paddingBottom: 270 }}>
        <Big at={L} size={150}>7/24 GÜVENDE</Big>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22, marginTop: 30 }}>
          {items.map(([ic, a, b, at]) => {
            const f = useCurrentFrame();
            const sp = spring({ frame: f - s(L + at), fps: FPS, config: { damping: 13, stiffness: 150 } });
            const on = t >= L + at;
            return (
              <div key={a} style={{ height: 250, borderRadius: 34, padding: 28, background: on ? "rgba(240,249,255,.95)" : "rgba(240,249,255,.12)", border: `3px solid ${on ? C.aqua : "rgba(240,249,255,.25)"}`, display: "flex", flexDirection: "column", justifyContent: "space-between", transform: `perspective(900px) rotateY(${(1 - sp) * 90}deg)`, opacity: Math.min(1, sp * 1.5) }}>
                <div style={{ width: 84, height: 84, borderRadius: 24, background: C.deep, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Icon n={ic} size={52} color={C.aqua} sw={2.2} />
                </div>
                <div>
                  <div style={{ fontFamily: DISP, fontSize: 76, color: C.deep, lineHeight: 0.9 }}>{a}</div>
                  <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 34, color: C.sea }}>{b}</div>
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 8 — NEARBY: stylised coastline map with popping pins + E-5 line */
const Near: React.FC = () => {
  const t = useT();
  const L = SC.near.lead;
  const pins: [string, string, number, number, number][] = [
    ["cart", "Market", 300, 640, 0],
    ["plus", "Eczane", 700, 560, 0.84],
    ["fork", "Restoran", 520, 860, 1.72],
    ["bus", "Toplu Taşıma", 820, 900, 2.48],
  ];
  const road = pr(t, L + 4.1, L + 5.0, inOut);
  const draw = pr(t, 0.1, 1.2, inOut);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${C.sand} 0%, #EAD6AE 52%, ${C.sky} 52.1%, ${C.sea} 100%)` }}>
      {/* grid */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.25 }}>
        {Array.from({ length: 12 }).map((_, i) => <line key={`v${i}`} x1={i * 90} y1={0} x2={i * 90} y2={1000} stroke={C.sea} strokeWidth={1.5} />)}
        {Array.from({ length: 11 }).map((_, i) => <line key={`h${i}`} x1={0} y1={i * 95} x2={1080} y2={i * 95} stroke={C.sea} strokeWidth={1.5} />)}
      </svg>
      {/* coastline */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path d="M0 1000 C 180 960, 300 1040, 480 990 S 820 940, 1080 1010" fill="none" stroke={C.foam} strokeWidth={14} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
        {/* E-5 road */}
        <path d="M-20 420 C 260 380, 620 470, 1100 360" fill="none" stroke={C.sunset} strokeWidth={30} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - road} />
        <path d="M-20 420 C 260 380, 620 470, 1100 360" fill="none" stroke={C.foam} strokeWidth={4} strokeDasharray="22 22" opacity={road} />
        {/* home marker */}
        <g transform="translate(540 960)">
          <circle r={36 + 14 * Math.sin(t * 5)} fill="rgba(251,146,60,.3)" />
          <circle r={30} fill={C.sun} stroke={C.foam} strokeWidth={6} />
        </g>
      </svg>
      {/* E-5 shield */}
      <div style={{ position: "absolute", left: 90, top: 290, opacity: road, transform: `scale(${0.6 + 0.4 * road})` }}>
        <div style={{ padding: "8px 26px", borderRadius: 14, background: "#0B6E3A", border: `5px solid ${C.foam}`, fontFamily: DISP, fontSize: 78, color: C.foam, lineHeight: 1 }}>E-5</div>
      </div>
      {pins.map(([ic, label, x, y, at]) => {
        const f = useCurrentFrame();
        const sp = spring({ frame: f - s(L + at), fps: FPS, config: { damping: 10, stiffness: 180, mass: 0.6 } });
        return (
          <div key={label} style={{ position: "absolute", left: x - 60, top: y - 150, display: "flex", flexDirection: "column", alignItems: "center", transform: `translateY(${(1 - sp) * -200}px) scale(${sp})`, transformOrigin: "50% 100%" }}>
            <div style={{ padding: "10px 22px", borderRadius: 16, background: C.deep, fontFamily: SANS, fontWeight: 800, fontSize: 34, color: C.foam, whiteSpace: "nowrap", marginBottom: 8 }}>{label}</div>
            <div style={{ width: 96, height: 96, borderRadius: "50% 50% 50% 0", transform: "rotate(-45deg)", background: C.foam, border: `6px solid ${C.deep}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ transform: "rotate(45deg)" }}><Icon n={ic} size={46} color={C.deep} sw={2.3} /></div>
            </div>
          </div>
        );
      })}
      <Waves h={300} opacity={0.6} colors={[C.aqua, C.sky, C.sea]} />
      <AbsoluteFill style={{ padding: "0 64px", justifyContent: "flex-end", paddingBottom: 280 }}>
        <Big at={L + 2.48} size={150}>HER ŞEY YAKIN</Big>
        <Rise at={L + 4.22}><div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 52, color: C.foam }}>E-5 ve ana yollara kolay ulaşım</div></Rise>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 9 — IDEAL: summer house + four seasons (diagonal split day/night) */
const Ideal: React.FC = () => {
  const t = useT();
  const L = SC.ideal.lead;
  const split = pr(t, L + 0.9, L + 1.5, inOut);
  return (
    <AbsoluteFill>
      <Photo src={A("k8.jpg")} len={3.6} z={[1.15, 1.05]} />
      <AbsoluteFill style={{ clipPath: `polygon(${100 - split * 100}% 100%, 100% ${100 - split * 160}%, 100% 100%)` }}>
        <Photo src={A("k3.jpg")} len={3.6} z={[1.05, 1.15]} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "rgba(6,40,61,.35)" }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", textAlign: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <Icon n="sun" size={110} color={C.sun} sw={2.2} />
          <Big at={L} size={200}>YAZLIK</Big>
        </div>
        <Big at={L + 0.95} size={110} color={C.aqua}>+</Big>
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <Big at={L + 1.08} size={200}>4 MEVSİM</Big>
          <Icon n="leaf" size={100} color={C.aqua} sw={2.2} />
        </div>
        <div style={{ marginTop: 30 }}><Tag at={L + 1.9} text="YAŞAM İÇİN İDEAL" /></div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 10 — END CARD: sunset over the sea */
const End: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const L = SC.end.lead;
  const logo = spring({ frame: f - s(0.3), fps: FPS, config: { damping: 13, stiffness: 90 } });
  const sun = pr(t, 0, 2.2, Easing.out(Easing.cubic));
  const pulse = 1 + 0.035 * Math.max(0, Math.sin((t - 3) * Math.PI * 1.9));
  const sweep = ((t - 2.6) % 2.2) / 2.2;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${C.deep} 0%, ${C.sea} 45%, ${C.sunset} 78%, ${C.sun} 100%)` }}>
      <div style={{ position: "absolute", left: 540 - 260, top: 1520 - sun * 260, width: 520, height: 520, borderRadius: "50%", background: `radial-gradient(circle, #FFD08A 0%, ${C.sun} 55%, rgba(251,146,60,0) 72%)` }} />
      <Waves h={420} colors={[C.sky, C.sea, C.deep]} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 280 }}>
        <div style={{ transform: `scale(${0.6 + 0.4 * logo}) translateY(${(1 - logo) * 60}px)`, opacity: Math.min(1, logo * 1.5) }}>
          <Img src={K("r/logo_light.png")} style={{ width: 580 }} />
        </div>
        <div style={{ marginTop: 50, textAlign: "center" }}>
          <Big at={L} size={110}>DETAYLI BİLGİ</Big>
          <Rise at={L + 1.17}><div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 52, color: C.sand }}>ve yerinde görmek için</div></Rise>
        </div>
        <div style={{ marginTop: 60, position: "relative", overflow: "hidden", borderRadius: 999, transform: `scale(${pr(t, L + 3.0, L + 3.6) * pulse})`, background: C.foam, boxShadow: "0 20px 60px rgba(0,0,0,.35)", padding: "28px 54px", display: "flex", alignItems: "center", gap: 22 }}>
          <Icon n="phone" size={60} color={C.sunset} sw={2.4} />
          <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 70, color: C.deep }}>{PHONE}</span>
          {t > 2.6 && <div style={{ position: "absolute", top: 0, bottom: 0, width: 140, left: `${-20 + sweep * 140}%`, background: "linear-gradient(90deg, transparent, rgba(56,189,248,.45), transparent)", transform: "skewX(-20deg)" }} />}
        </div>
        <Rise at={L + 3.8} style={{ marginTop: 40 }}>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 38, letterSpacing: 10, color: C.foam }}>KİRALIK 1+1 · KUMBURGAZ</div>
        </Rise>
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
  // wavy progress line
  let d = "M0 20";
  for (let x = 0; x <= 960; x += 12) d += ` L${x} ${20 + 7 * Math.sin(x / 40 - t * 5)}`;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 44, top: 48, padding: "14px 22px", borderRadius: 22, background: "rgba(6,40,61,.62)", backdropFilter: "blur(10px)", opacity: intro }}>
        <Img src={K("r/logo_light.png")} style={{ width: 170, display: "block" }} />
      </div>
      <div style={{ position: "absolute", right: 48, top: 66, padding: "10px 24px", borderRadius: 999, background: C.sun, fontFamily: SANS, fontWeight: 900, fontSize: 32, letterSpacing: 5, color: C.deep, opacity: intro }}>KİRALIK 1+1</div>
      <div style={{ position: "absolute", left: 60, bottom: 110, fontFamily: SANS, fontWeight: 800, fontSize: 34, letterSpacing: 4, color: C.foam, opacity: intro, textShadow: "0 2px 10px rgba(0,0,0,.5)" }}>{PHONE}</div>
      <svg width={960} height={40} style={{ position: "absolute", left: 60, bottom: 56, opacity: intro }}>
        <path d={d} fill="none" stroke="rgba(240,249,255,.25)" strokeWidth={5} />
        <path d={d} fill="none" stroke={C.aqua} strokeWidth={6} strokeLinecap="round" style={{ clipPath: `inset(0 ${100 - prog * 100}% 0 0)` }} />
      </svg>
    </AbsoluteFill>
  );
};

/* ================================================================= ROOT */
const SCENES: Record<string, React.FC> = { hook: Hook, view: View, specs: Specs, inside: Inside, ready: Ready, beach: Beach, secure: Secure, near: Near, ideal: Ideal, end: End };

export const Kumburgaz: React.FC = () => {
  const total = KUMBURGAZ_TOTAL;
  return (
    <AbsoluteFill style={{ background: C.deep }}>
      {LINES.map(([k]) => {
        const S = SCENES[k];
        const sc = SC[k];
        return (
          <Sequence key={k} from={sc.from} durationInFrames={sc.dur + (k === "end" ? 0 : OVER)} name={k}>
            <AbsoluteFill style={{ zIndex: 0 }}>
              <Enter type={TR[k]}>
                <S />
              </Enter>
            </AbsoluteFill>
          </Sequence>
        );
      })}
      <Chrome />
      {LINES.map(([k]) => (
        <Sequence key={`a-${k}`} from={SC[k].from + s(SC[k].lead)} name={`vo-${k}`}>
          <Audio src={K(`vo/${SC[k].file}.mp3`)} />
        </Sequence>
      ))}
      <Audio src={K("music.mp3")} volume={(f) => interpolate(f, [0, 20, total - 60, total - 5], [0, 0.17, 0.17, 0], cl)} />
    </AbsoluteFill>
  );
};
