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
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import { loadFont as loadOutfit } from "@remotion/google-fonts/Outfit";

const { fontFamily: SERIF } = loadPlayfair("normal", { weights: ["600", "700", "800", "900"], subsets: ["latin", "latin-ext"] });
const { fontFamily: SANS } = loadOutfit("normal", { weights: ["400", "500", "600", "700", "800"], subsets: ["latin", "latin-ext"] });

const FPS = 30;
const s = (x: number) => Math.round(x * FPS);
const A = (n: string) => staticFile(`onur/a/${n}`);
const O = (n: string) => staticFile(`onur/${n}`);

/* ------------------------------------------------------------------ tokens */
const C = {
  night: "#0B1430",
  navy: "#13235A",
  royal: "#1F3FA8",
  amber: "#FFB938",
  amberDeep: "#F08A1C",
  ivory: "#FBF6EC",
  mist: "#C9D3EE",
};
const PHONE = "+90 534 878 42 22";
const GLOW = `0 0 18px ${C.amber}, 0 0 46px rgba(255,170,40,.55)`;

/* -------------------------------------------- timeline from measured VO */
type Line = [key: string, lead: number, dur: number, file: string];
const LINES: Line[] = [
  ["hook", 0.45, 5.64, "l1"],
  ["ready", 0.3, 4.52, "l2"],
  ["living", 0.3, 4.36, "l3"],
  ["kitchen", 0.3, 4.83, "l4"],
  ["bed", 0.3, 5.64, "l5"],
  ["bath", 0.3, 4.99, "l6"],
  ["site", 0.3, 7.31, "l7"],
  ["amen", 0.3, 7.16, "l8"],
  ["invest", 0.3, 3.16, "l9"],
  ["end", 0.3, 4.75, "l10"],
];
const TAIL = 0.12;
const OVER = 12;
const SC: Record<string, { from: number; dur: number; lead: number; file: string }> = {};
let acc = 0;
for (const [k, lead, dur, file] of LINES) {
  const len = lead + dur + TAIL + (k === "end" ? 3.4 : 0);
  SC[k] = { from: s(acc), dur: s(len), lead, file };
  acc += len;
}
export const ONUR_TOTAL = s(acc);

const ease = Easing.bezier(0.16, 1, 0.3, 1);
const inOut = Easing.bezier(0.7, 0, 0.3, 1);
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const pr = (t: number, a: number, b: number, e = ease) => interpolate(t, [a, b], [0, 1], { ...cl, easing: e });
const useT = () => useCurrentFrame() / FPS;

/* --------------------------------------------------------------- icons */
const ICONS: Record<string, React.ReactNode> = {
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  sofa: <><path d="M4 11V8a2 2 0 012-2h12a2 2 0 012 2v3" /><path d="M2 12a2 2 0 014 0v2h12v-2a2 2 0 014 0v5H2z" /><path d="M5 17v2M19 17v2" /></>,
  tv: <><rect x="3" y="5" width="18" height="12" rx="1.5" /><path d="M8 20h8" /></>,
  table: <><path d="M3 9h18M5 9v10M19 9v10M8 9l-1 5M16 9l1 5" /></>,
  chef: <><rect x="4" y="4" width="16" height="16" rx="2" /><circle cx="9" cy="9" r="2" /><circle cx="15" cy="9" r="2" /><path d="M7 15h10" /></>,
  fridge: <><rect x="6" y="2.5" width="12" height="19" rx="2" /><path d="M6 10h12M9 6v2M9 13v3" /></>,
  dish: <><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M4 7h16" /><circle cx="12" cy="14" r="4" /></>,
  bed: <><path d="M3 18V7M3 13h18v5M21 18v-3a3 3 0 00-3-3h-7v1" /><circle cx="7" cy="10.5" r="1.6" /></>,
  wardrobe: <><rect x="4" y="2.5" width="16" height="19" rx="1.5" /><path d="M12 2.5v19M10 11v2M14 11v2" /></>,
  bunk: <><path d="M4 3v18M20 3v18M4 9h16M4 16h16" /></>,
  bath: <><path d="M3 12h18v3a5 5 0 01-5 5H8a5 5 0 01-5-5z" /><path d="M6 12V5a2 2 0 014 0" /></>,
  wash: <><rect x="4" y="2.5" width="16" height="19" rx="2" /><circle cx="12" cy="13" r="4.5" /><path d="M7 6h2" /></>,
  snow: <><path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7" /></>,
  car: <><path d="M4 16v-4l2-5h12l2 5v4z" /><circle cx="7.5" cy="16.5" r="1.8" /><circle cx="16.5" cy="16.5" r="1.8" /></>,
  lift: <><rect x="4" y="2.5" width="16" height="19" rx="1.5" /><path d="M9 9l3-3 3 3M9 15l3 3 3-3" /></>,
  box: <><path d="M3 7.5L12 3l9 4.5v9L12 21l-9-4.5z" /><path d="M3 7.5L12 12l9-4.5M12 12v9" /></>,
  tree: <><path d="M12 22v-6" /><path d="M12 2l6 9h-3l4 5H5l4-5H6z" /></>,
  pool: <><path d="M2 16c2 0 2-1.5 4-1.5s2 1.5 4 1.5 2-1.5 4-1.5 2 1.5 4 1.5 2-1.5 4-1.5M2 20c2 0 2-1.5 4-1.5s2 1.5 4 1.5 2-1.5 4-1.5 2 1.5 4 1.5 2-1.5 4-1.5" /><path d="M8 14V5a2 2 0 014 0M14 14V5" /></>,
  gym: <><path d="M6 7v10M18 7v10M3 9.5v5M21 9.5v5M6 12h12" /></>,
  run: <><circle cx="14" cy="4" r="2" /><path d="M7 21l3-6 3 2v5M10 15l1-6 5 3 3-1M11 9l-4 2-1 3" /></>,
  hall: <><path d="M3 21V9l9-6 9 6v12z" /><path d="M9 21v-6h6v6" /></>,
  key: <><circle cx="8" cy="8" r="4.5" /><path d="M11.2 11.2L20 20M16 16l2.5-2.5M18 18l2-2" /></>,
  phone: <path d="M5 3h4l2 5-2.5 1.5a11 11 0 006 6L16 13l5 2v4a2 2 0 01-2 2A16 16 0 013 5a2 2 0 012-2z" />,
};
const Icon: React.FC<{ n: string; size?: number; color?: string; sw?: number }> = ({ n, size = 44, color = C.amber, sw = 1.8 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
    {ICONS[n]}
  </svg>
);

/* ------------------------------------------------------------ media */
const Photo: React.FC<{
  src: string; t0?: number; len?: number; z?: [number, number]; x?: [number, number]; y?: [number, number]; pos?: string; dim?: number;
}> = ({ src, t0 = 0, len = 6, z = [1.08, 1.2], x = [0, 0], y = [0, 0], pos = "50% 50%", dim = 0 }) => {
  const t = useT();
  const p = pr(t, t0, t0 + len, Easing.linear);
  const sc = interpolate(p, [0, 1], z);
  const tx = interpolate(p, [0, 1], x);
  const ty = interpolate(p, [0, 1], y);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: C.night }}>
      <Img
        src={src}
        style={{
          width: "100%", height: "100%", objectFit: "cover", objectPosition: pos,
          transform: `translate(${tx}px, ${ty}px) scale(${sc})`,
          filter: `contrast(1.07) saturate(1.1) brightness(${1.02 - dim})`,
        }}
      />
    </AbsoluteFill>
  );
};

const Vid: React.FC<{ src: string; rate?: number; z?: [number, number]; len?: number; dim?: number; start?: number; pan?: [number, number] }> = ({ src, rate = 1, z = [1, 1.06], len = 6, dim = 0, start = 0, pan = [50, 50] }) => {
  const t = useT();
  const sc = interpolate(t, [0, len], z, cl);
  const px = interpolate(t, [0, len], pan, { ...cl, easing: Easing.inOut(Easing.sin) });
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: C.night }}>
      <OffthreadVideo
        src={src}
        muted
        playbackRate={rate}
        startFrom={start}
        style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: `${px}% 50%`, transform: `scale(${sc})`, filter: `contrast(1.05) saturate(1.08) brightness(${1 - dim})` }}
      />
    </AbsoluteFill>
  );
};

/** Swap between several visuals inside a scene with a fast "light-blade" whip */
const Shots: React.FC<{ cuts: number[]; children: React.ReactNode[]; dir?: 1 | -1 }> = ({ cuts, children, dir = 1 }) => {
  const t = useT();
  return (
    <AbsoluteFill style={{ zIndex: 0 }}>
      {children.map((c, i) => {
        const a = i === 0 ? -1 : cuts[i - 1];
        const b = i < cuts.length ? cuts[i] : 999;
        if (t < a - 0.01 || t > b + 0.35) return null;
        const p = i === 0 ? 1 : pr(t, a, a + 0.35, inOut);
        const d = (i % 2 === 0 ? 1 : -1) * dir;
        return (
          <AbsoluteFill key={i} style={{ clipPath: i === 0 ? undefined : d > 0 ? `inset(0 0 0 ${(1 - p) * 100}%)` : `inset(0 ${(1 - p) * 100}% 0 0)`, zIndex: i }}>
            <AbsoluteFill style={{ transform: `translateX(${(1 - p) * 220 * d}px) scale(${1 + (1 - p) * 0.12})` }}>{c}</AbsoluteFill>
            {i > 0 && p < 1 && (
              <div style={{ position: "absolute", top: 0, bottom: 0, width: 10, left: d > 0 ? `${(1 - p) * 100}%` : undefined, right: d < 0 ? `${(1 - p) * 100}%` : undefined, background: C.amber, boxShadow: GLOW, transform: "translateX(-50%)" }} />
            )}
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ text bits */
const Shade: React.FC<{ top?: number; bottom?: number }> = ({ top = 0.55, bottom = 0.92 }) => (
  <AbsoluteFill
    style={{
      background: `linear-gradient(180deg, rgba(11,20,48,${top}) 0%, rgba(11,20,48,0) 26%, rgba(11,20,48,0) 42%, rgba(11,20,48,${bottom * 0.75}) 66%, rgba(11,20,48,${bottom}) 100%)`,
    }}
  />
);

const Rise: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, children, style }) => {
  const t = useT();
  const p = pr(t, at, at + 0.7);
  return (
    <div style={{ overflow: "hidden", paddingBottom: 8, ...style }}>
      <div style={{ transform: `translateY(${(1 - p) * 110}%) skewY(${(1 - p) * 6}deg)`, opacity: p > 0 ? 1 : 0 }}>{children}</div>
    </div>
  );
};

const Chip: React.FC<{ at: number; icon: string; text: string; big?: boolean; style?: React.CSSProperties }> = ({ at, icon, text, big, style }) => {
  const f = useCurrentFrame();
  const sp = spring({ frame: f - s(at), fps: FPS, config: { damping: 15, stiffness: 170, mass: 0.7 } });
  const t = f / FPS;
  const line = pr(t, at + 0.05, at + 0.55);
  return (
    <div
      style={{
        display: "inline-flex", alignItems: "center", gap: 20, padding: big ? "22px 36px 22px 24px" : "16px 30px 16px 18px",
        borderRadius: 999, background: "rgba(11,20,48,.74)", backdropFilter: "blur(14px)",
        border: `2px solid rgba(255,185,56,${0.25 + 0.6 * line})`, boxShadow: `0 14px 40px rgba(0,0,0,.35), 0 0 ${24 * line}px rgba(255,170,40,.35)`,
        opacity: Math.min(1, sp * 1.6), transform: `translateX(${(1 - sp) * -90}px) scale(${0.85 + 0.15 * sp})`, transformOrigin: "left center",
        ...style,
      }}
    >
      <div style={{ width: big ? 64 : 54, height: big ? 64 : 54, borderRadius: 999, background: "rgba(255,185,56,.14)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Icon n={icon} size={big ? 40 : 34} />
      </div>
      <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: big ? 50 : 44, color: C.ivory, letterSpacing: 0.5 }}>{text}</span>
    </div>
  );
};

const Kicker: React.FC<{ at: number; text: string }> = ({ at, text }) => {
  const t = useT();
  const p = pr(t, at, at + 0.6);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 18, opacity: p }}>
      <div style={{ width: 90 * p, height: 4, background: C.amber, boxShadow: GLOW, borderRadius: 4 }} />
      <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 34, letterSpacing: 9, color: C.amber }}>{text}</span>
    </div>
  );
};

const H: React.FC<{ at: number; children: React.ReactNode; size?: number; color?: string; italic?: boolean }> = ({ at, children, size = 118, color = C.ivory, italic }) => (
  <Rise at={at}>
    <div style={{ fontFamily: SERIF, fontWeight: 800, fontStyle: italic ? "italic" : "normal", fontSize: size, lineHeight: 1.02, color, textShadow: "0 6px 30px rgba(0,0,0,.45)" }}>{children}</div>
  </Rise>
);

/* ------------------------------------------------------- transitions */
type Tr = "none" | "cove" | "door" | "iris" | "zoom" | "blinds";
const TR: Record<string, Tr> = {
  hook: "none", ready: "door", living: "cove", kitchen: "blinds", bed: "iris", bath: "cove",
  site: "zoom", amen: "door", invest: "iris", end: "blinds",
};

const Enter: React.FC<{ type: Tr; children: React.ReactNode }> = ({ type, children }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [0, OVER], [0, 1], { ...cl, easing: inOut });
  if (type === "none" || p >= 1) return <AbsoluteFill>{children}</AbsoluteFill>;
  if (type === "cove") {
    // a glowing LED strip sweeps down from the ceiling revealing the room
    const y = p * 100;
    return (
      <AbsoluteFill>
        <AbsoluteFill style={{ clipPath: `inset(0 0 ${100 - y}% 0)` }}>{children}</AbsoluteFill>
        <div style={{ position: "absolute", left: 0, right: 0, top: `${y}%`, height: 14, marginTop: -7, background: C.amber, boxShadow: `${GLOW}, 0 0 120px 30px rgba(255,170,40,.45)` }} />
      </AbsoluteFill>
    );
  }
  if (type === "door") {
    // two navy door leaves swing open in 3D
    const a = p * 100;
    return (
      <AbsoluteFill style={{ perspective: 1600 }}>
        <AbsoluteFill style={{ transform: `scale(${1.12 - 0.12 * p})` }}>{children}</AbsoluteFill>
        {[0, 1].map((i) => (
          <div
            key={i}
            style={{
              position: "absolute", top: 0, bottom: 0, width: "50%", left: i === 0 ? 0 : "50%",
              background: `linear-gradient(${i === 0 ? 90 : 270}deg, ${C.night}, ${C.navy})`,
              transformOrigin: i === 0 ? "left center" : "right center",
              transform: `rotateY(${i === 0 ? -a : a}deg)`, opacity: 1 - pr(p, 0.75, 1),
              borderRight: i === 0 ? `6px solid ${C.amber}` : undefined, borderLeft: i === 1 ? `6px solid ${C.amber}` : undefined,
              boxShadow: GLOW,
            }}
          >
            <div style={{ position: "absolute", top: "50%", [i === 0 ? "right" : "left"]: 40, width: 12, height: 150, marginTop: -75, borderRadius: 8, background: C.amber }} />
          </div>
        ))}
      </AbsoluteFill>
    );
  }
  if (type === "iris") {
    const r = p * 120;
    return (
      <AbsoluteFill>
        <AbsoluteFill style={{ clipPath: `circle(${r}% at 50% 46%)` }}>{children}</AbsoluteFill>
        <div style={{ position: "absolute", left: "50%", top: "46%", width: r * 2 * 22, height: r * 2 * 22, transform: "translate(-50%,-50%)", borderRadius: "50%", border: `10px solid ${C.amber}`, boxShadow: GLOW, opacity: 1 - p * 0.6 }} />
      </AbsoluteFill>
    );
  }
  if (type === "zoom") {
    return (
      <AbsoluteFill style={{ opacity: p, transform: `scale(${1.5 - 0.5 * p})`, filter: `blur(${(1 - p) * 22}px)` }}>{children}</AbsoluteFill>
    );
  }
  // blinds — 8 vertical slats open like louvres
  const N = 8;
  return (
    <AbsoluteFill>
      {Array.from({ length: N }).map((_, i) => {
        const q = interpolate(f, [i * 0.8, OVER - (N - i) * 0.25 + 2], [0, 1], { ...cl, easing: inOut });
        return (
          <AbsoluteFill key={i} style={{ clipPath: `inset(0 ${100 - ((i + 1) / N) * 100}% 0 ${(i / N) * 100 + (1 - q) * (100 / N)}%)` }}>
            {children}
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};

/* ================================================================ SCENES */

/** 1 — HOOK: drone over Onur Park Life */
const Hook: React.FC = () => {
  const t = useT();
  const L = SC.hook.lead;
  const letters = "ONUR PARK LIFE".split("");
  return (
    <AbsoluteFill>
      <Vid src={O("v_ext.mp4")} rate={1.0} z={[1.0, 1.08]} len={6.3} pan={[18, 72]} />
      <Shade top={0.5} bottom={0.95} />
      <AbsoluteFill style={{ padding: "0 70px", justifyContent: "flex-end", paddingBottom: 300 }}>
        <Kicker at={L + 0.1} text="İSTANBUL · SATILIK" />
        <div style={{ display: "flex", flexWrap: "wrap", marginTop: 26, perspective: 900 }}>
          {letters.map((ch, i) => {
            const p = pr(t, L + 0.15 + i * 0.045, L + 0.75 + i * 0.045);
            return (
              <span key={i} style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 150, lineHeight: 1, color: C.ivory, display: "inline-block", width: ch === " " ? 44 : undefined, opacity: p, transform: `rotateX(${(1 - p) * -90}deg) translateY(${(1 - p) * 40}px)`, transformOrigin: "50% 100%", textShadow: "0 8px 40px rgba(0,0,0,.5)" }}>
                {ch}
              </span>
            );
          })}
        </div>
        <div style={{ display: "flex", gap: 18, marginTop: 34, flexWrap: "wrap" }}>
          <Chip at={L + 1.96} icon="sofa" text="Tamamen Eşyalı" big />
        </div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 26, marginTop: 30 }}>
          <Rise at={L + 3.39}>
            <span style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 92, color: C.amber, textShadow: GLOW }}>Lüks</span>
          </Rise>
          <Rise at={L + 3.5}>
            <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 150, color: C.ivory, lineHeight: 1 }}>2+1</span>
          </Rise>
          <Rise at={L + 3.62}>
            <span style={{ fontFamily: SANS, fontWeight: 600, fontSize: 64, color: C.ivory }}>Daire</span>
          </Rise>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 2 — READY: brand new furniture, ready to move in */
const Ready: React.FC = () => {
  const t = useT();
  const L = SC.ready.lead;
  const words: [string, number][] = [["YENİ", 0], ["KALİTELİ", 0.6], ["HİÇ KULLANILMAMIŞ", 1.35]];
  const keyP = pr(t, L + 3.45, L + 4.1);
  return (
    <AbsoluteFill>
      <Photo src={A("p1.jpg")} len={5.5} z={[1.04, 1.16]} y={[0, -30]} />
      <Shade top={0.55} bottom={0.95} />
      <AbsoluteFill style={{ padding: "0 70px", justifyContent: "flex-end", paddingBottom: 280 }}>
        {words.map(([w, at]) => (
          <Rise key={w} at={L + at}>
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
              <Icon n="check" size={60} sw={2.6} />
              <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 76, color: C.ivory, letterSpacing: 2 }}>{w}</span>
            </div>
          </Rise>
        ))}
        <Rise at={L + 1.55} style={{ marginTop: 6 }}>
          <span style={{ fontFamily: SANS, fontWeight: 500, fontSize: 46, color: C.mist }}>mobilyalarla</span>
        </Rise>
        <div style={{ marginTop: 40, display: "flex", alignItems: "center", gap: 26, opacity: keyP, transform: `translateY(${(1 - keyP) * 40}px)` }}>
          <div style={{ width: 120, height: 120, borderRadius: 30, background: C.amber, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: GLOW, transform: `rotate(${(1 - keyP) * -120}deg)` }}>
            <Icon n="key" size={76} color={C.night} sw={2.2} />
          </div>
          <span style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 800, fontSize: 96, color: C.ivory, lineHeight: 1 }}>Taşınmaya Hazır</span>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 3 — LIVING ROOM */
const Living: React.FC = () => {
  const L = SC.living.lead;
  return (
    <AbsoluteFill>
      <Shots cuts={[L + 2.15, L + 3.3]}>
        <Vid src={O("v_living.mp4")} rate={1.6} z={[1, 1.04]} />
        <Photo src={A("p2.jpg")} t0={L + 2.1} len={2} z={[1.15, 1.05]} />
        <Photo src={A("p5.jpg")} t0={L + 3.3} len={2} z={[1.05, 1.15]} x={[20, -20]} />
      </Shots>
      <Shade top={0.5} bottom={0.9} />
      <AbsoluteFill style={{ padding: "0 70px", justifyContent: "flex-end", paddingBottom: 270, gap: 20 }}>
        <Kicker at={L} text="SALON" />
        <H at={L + 0.05} size={124}>Geniş Salon</H>
        <div style={{ display: "flex", flexDirection: "column", gap: 18, marginTop: 14, alignItems: "flex-start" }}>
          <Chip at={L + 1.0} icon="sofa" text="Şık Oturma Grubu" />
          <Chip at={L + 2.3} icon="tv" text="Televizyon" />
          <Chip at={L + 3.3} icon="table" text="Yemek Masası" />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 4 — KITCHEN */
const Kitchen: React.FC = () => {
  const L = SC.kitchen.lead;
  return (
    <AbsoluteFill>
      <Shots cuts={[L + 2.45]} dir={-1}>
        <Photo src={A("p13.jpg")} len={3} z={[1.05, 1.15]} pos="50% 40%" />
        <Photo src={A("p12.jpg")} t0={L + 2.4} len={3} z={[1.15, 1.05]} y={[0, -40]} />
      </Shots>
      <Shade top={0.5} bottom={0.92} />
      <AbsoluteFill style={{ padding: "0 70px", justifyContent: "flex-end", paddingBottom: 270, gap: 20 }}>
        <Kicker at={L} text="MUTFAK" />
        <H at={L + 0.05} size={118}>Kapalı Mutfak</H>
        <div style={{ display: "flex", flexDirection: "column", gap: 18, marginTop: 14, alignItems: "flex-start" }}>
          <Chip at={L + 1.25} icon="chef" text="Ankastre Set" />
          <Chip at={L + 2.45} icon="fridge" text="Buzdolabı" />
          <Chip at={L + 3.3} icon="dish" text="Bulaşık Makinesi" />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 5 — BEDROOMS: 3D card flip between master and kids room */
const Bed: React.FC = () => {
  const t = useT();
  const L = SC.bed.lead;
  const flip = pr(t, L + 3.55, L + 4.15, inOut);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 35%, ${C.navy}, ${C.night})` }}>
      <AbsoluteFill style={{ perspective: 2200 }}>
        <AbsoluteFill style={{ transformStyle: "preserve-3d", transform: `rotateY(${flip * 180}deg) scale(${1 - Math.sin(flip * Math.PI) * 0.16})` }}>
          <AbsoluteFill style={{ backfaceVisibility: "hidden" }}>
            <Shots cuts={[L + 2.1]}>
              <Photo src={A("p6.jpg")} len={2.6} z={[1.05, 1.16]} />
              <Photo src={A("p11.jpg")} t0={L + 2.1} len={2} z={[1.12, 1.04]} />
            </Shots>
          </AbsoluteFill>
          <AbsoluteFill style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}>
            <Photo src={A("p4.jpg")} t0={L + 3.8} len={2.4} z={[1.06, 1.16]} />
          </AbsoluteFill>
        </AbsoluteFill>
      </AbsoluteFill>
      <Shade top={0.5} bottom={0.92} />
      <AbsoluteFill style={{ padding: "0 70px", justifyContent: "flex-end", paddingBottom: 270, gap: 18 }}>
        <Kicker at={L} text="YATAK ODALARI" />
        <div style={{ position: "relative", height: 130 }}>
          <div style={{ position: "absolute", opacity: 1 - flip }}>
            <H at={L + 0.05} size={112}>Ebeveyn Odası</H>
          </div>
          <div style={{ position: "absolute", opacity: flip }}>
            <H at={L + 3.9} size={112}>Çocuk Odası</H>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18, marginTop: 8, alignItems: "flex-start" }}>
          <Chip at={L + 0.9} icon="bed" text="Çift Kişilik Yatak" />
          <Chip at={L + 2.25} icon="wardrobe" text="Geniş Gardırop" />
          <Chip at={L + 4.05} icon="bunk" text="2 Adet Yatak" big />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 6 — BATHS + appliances: photo mosaic that re-arranges */
const Bath: React.FC = () => {
  const t = useT();
  const L = SC.bath.lead;
  const tiles: [string, number, number, number, number, number][] = [
    // src, at, left, top, w, h
    ["p3.jpg", 0.0, 0, 0, 1080, 1920],
    ["p14.jpg", 1.45, 540, 0, 540, 1920],
    ["p8.jpg", 2.7, 0, 960, 540, 960],
  ];
  const ac = pr(t, L + 3.9, L + 4.35, inOut);
  return (
    <AbsoluteFill style={{ background: C.night }}>
      {tiles.map(([src, at, l, tp, w, h], i) => {
        const p = i === 0 ? 1 : pr(t, L + at, L + at + 0.45, inOut);
        // first tile shrinks to make room for the others
        let style: React.CSSProperties = { left: l, top: tp, width: w, height: h };
        if (i === 0) {
          const p1 = pr(t, L + 1.45, L + 1.9, inOut);
          const p2 = pr(t, L + 2.7, L + 3.15, inOut);
          style = { left: 0, top: 0, width: 1080 - 540 * p1, height: 1920 - 960 * p2 };
        }
        return (
          <div key={src} style={{ position: "absolute", overflow: "hidden", ...style, opacity: i === 0 ? 1 : p, transform: i === 0 ? undefined : `translateY(${(1 - p) * (i === 1 ? -300 : 300)}px)`, outline: `3px solid ${C.night}` }}>
            <Img src={A(src)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.05 + 0.08 * pr(t, L + at, L + at + 5, Easing.linear)})`, filter: "contrast(1.06) saturate(1.05)" }} />
          </div>
        );
      })}
      {/* AC reveal: living room with the split AC unit */}
      <AbsoluteFill style={{ clipPath: `circle(${ac * 120}% at 80% 28%)` }}>
        <Photo src={A("p5.jpg")} t0={L + 3.9} len={2} z={[1.25, 1.12]} pos="30% 30%" />
      </AbsoluteFill>
      <Shade top={0.5} bottom={0.94} />
      <AbsoluteFill style={{ padding: "0 70px", justifyContent: "flex-end", paddingBottom: 270, gap: 18 }}>
        <Kicker at={L} text="BANYO & DONANIM" />
        <div style={{ display: "flex", flexDirection: "column", gap: 18, alignItems: "flex-start" }}>
          <Chip at={L + 0.1} icon="bath" text="Ebeveyn Banyosu" />
          <Chip at={L + 1.5} icon="bath" text="İlave Banyo" />
          <Chip at={L + 2.75} icon="wash" text="Çamaşır Makinesi" />
          <Chip at={L + 4.0} icon="snow" text="2 Adet Klima" big />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** counter helper */
const Count: React.FC<{ at: number; to: number; dur?: number; fmt?: (n: number) => string }> = ({ at, to, dur = 0.9, fmt }) => {
  const t = useT();
  const v = Math.round(to * pr(t, at, at + dur, Easing.out(Easing.cubic)));
  return <>{fmt ? fmt(v) : v}</>;
};

/** 7 — SITE: big numbers, like a building directory panel */
const Site: React.FC = () => {
  const t = useT();
  const L = SC.site.lead;
  const rows: { at: number; n: React.ReactNode; unit: string; label: string; icon: string }[] = [
    { at: 0.1, n: <Count at={L + 0.1} to={4} />, unit: "KATLI", label: "Kapalı Otopark", icon: "car" },
    { at: 2.38, n: <Count at={L + 2.38} to={5} />, unit: "ASANSÖR", label: "Her Blokta", icon: "lift" },
    { at: 4.23, n: <>~<Count at={L + 4.23} to={10} /></>, unit: "m² DEPO", label: "Daireye Özel", icon: "box" },
  ];
  return (
    <AbsoluteFill>
      <Shots cuts={[L + 2.3]}>
        <Photo src={A("p9.jpg")} len={2.6} z={[1.0, 1.08]} x={[-60, 40]} dim={0.25} />
        <Photo src={A("p7.jpg")} t0={L + 2.3} len={5.5} z={[1.04, 1.2]} dim={0.3} />
      </Shots>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(11,20,48,.55), rgba(11,20,48,.35) 30%, rgba(11,20,48,.92) 62%)" }} />
      <AbsoluteFill style={{ padding: "0 64px", justifyContent: "flex-end", paddingBottom: 250 }}>
        <Kicker at={L} text="SİTE OLANAKLARI" />
        <div style={{ display: "flex", flexDirection: "column", gap: 22, marginTop: 30 }}>
          {rows.map((r, i) => {
            const p = pr(t, L + r.at, L + r.at + 0.55);
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 28, padding: "20px 30px", borderRadius: 28, background: "rgba(19,35,90,.62)", border: `2px solid rgba(255,185,56,${0.2 + 0.5 * p})`, opacity: p, transform: `perspective(900px) rotateX(${(1 - p) * 70}deg)`, transformOrigin: "50% 0%", backdropFilter: "blur(10px)" }}>
                <Icon n={r.icon} size={74} />
                <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 132, color: C.amber, lineHeight: 1, minWidth: 190, textShadow: GLOW }}>{r.n}</div>
                <div>
                  <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 46, color: C.ivory, letterSpacing: 3 }}>{r.unit}</div>
                  <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 40, color: C.mist }}>{r.label}</div>
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 8 — AMENITIES: 10.000 m² headline + icon grid */
const Amen: React.FC = () => {
  const t = useT();
  const L = SC.amen.lead;
  const grid: [string, string, number][] = [
    ["pool", "Kapalı Yüzme Havuzu", 2.8],
    ["gym", "Fitness & Duş Alanları", 4.27],
    ["run", "Açık Hava Spor Alanları", 5.35],
    ["hall", "Toplantı & Taziye Salonu", 6.3],
  ];
  return (
    <AbsoluteFill>
      <Photo src={A("p10.jpg")} len={7.6} z={[1.0, 1.0]} x={[260, -260]} pos="50% 50%" />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(11,20,48,.5) 0%, rgba(11,20,48,0) 22%, rgba(11,20,48,.2) 38%, rgba(11,20,48,.94) 60%)" }} />
      <AbsoluteFill style={{ padding: "0 64px", justifyContent: "flex-end", paddingBottom: 250 }}>
        <Kicker at={L} text="SOSYAL ALANLAR" />
        <div style={{ display: "flex", alignItems: "baseline", gap: 18, marginTop: 20 }}>
          <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 168, color: C.amber, lineHeight: 1, textShadow: GLOW }}>
            <Count at={L + 0.05} to={10000} dur={1.6} fmt={(n) => n.toLocaleString("tr-TR")} />
          </span>
          <Rise at={L + 0.4}><span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 70, color: C.ivory }}>m²</span></Rise>
        </div>
        <Rise at={L + 0.9}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <Icon n="tree" size={58} />
            <span style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 70, color: C.ivory }}>Peyzajlı Yeşil Alan</span>
          </div>
        </Rise>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginTop: 36 }}>
          {grid.map(([ic, tx, at]) => {
            const f = t;
            const p = pr(f, L + at, L + at + 0.5);
            return (
              <div key={tx} style={{ height: 210, borderRadius: 30, padding: "26px 26px", background: "rgba(19,35,90,.66)", border: `2px solid rgba(255,185,56,${0.15 + 0.55 * p})`, display: "flex", flexDirection: "column", justifyContent: "space-between", opacity: p, transform: `translateY(${(1 - p) * 60}px) scale(${0.88 + 0.12 * p})`, backdropFilter: "blur(10px)", boxShadow: `0 0 ${30 * p}px rgba(255,170,40,.25)` }}>
                <Icon n={ic} size={66} />
                <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 40, color: C.ivory, lineHeight: 1.12 }}>{tx}</span>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 9 — INVEST */
const Invest: React.FC = () => {
  const t = useT();
  const L = SC.invest.lead;
  const plus = pr(t, L + 0.75, L + 1.2);
  return (
    <AbsoluteFill>
      <Photo src={A("p16.jpg")} len={4} z={[1.2, 1.06]} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, rgba(11,20,48,.55), rgba(11,20,48,.9) 75%)" }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", textAlign: "center", gap: 10 }}>
        <H at={L} size={140}>Oturum</H>
        <div style={{ fontFamily: SERIF, fontWeight: 800, fontSize: 150, color: C.amber, textShadow: GLOW, transform: `scale(${plus}) rotate(${(1 - plus) * 180}deg)`, lineHeight: 1 }}>+</div>
        <H at={L + 0.75} size={140}>Yatırım</H>
        <Rise at={L + 1.6} style={{ marginTop: 30 }}>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 52, letterSpacing: 10, color: C.ivory, padding: "18px 44px", border: `2px solid ${C.amber}`, borderRadius: 999 }}>İDEAL FIRSAT</div>
        </Rise>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 10 — END CARD */
const End: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const L = SC.end.lead;
  const logo = spring({ frame: f - s(0.35), fps: FPS, config: { damping: 13, stiffness: 90 } });
  const frame = pr(t, 0.2, 1.6, inOut);
  const pulse = 1 + 0.035 * Math.max(0, Math.sin((t - 3) * Math.PI * 1.9));
  const sweep = ((t - 2.6) % 2.2) / 2.2;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 30%, ${C.royal} 0%, ${C.navy} 35%, ${C.night} 80%)` }}>
      {/* drawn cove-light frame */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <rect x={70} y={150} width={940} height={1620} rx={40} fill="none" stroke={C.amber} strokeWidth={5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - frame} style={{ filter: "drop-shadow(0 0 14px #FFB938)" }} />
      </svg>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}>
        <div style={{ transform: `perspective(1200px) rotateY(${(1 - logo) * 90}deg) scale(${0.7 + 0.3 * logo})`, opacity: Math.min(1, logo * 1.5) }}>
          <Img src={O("r/logo_light.png")} style={{ width: 600 }} />
        </div>
        <div style={{ marginTop: 70, textAlign: "center" }}>
          <Rise at={L + 0.0}><div style={{ fontFamily: SERIF, fontWeight: 800, fontSize: 76, color: C.ivory }}>Detaylı Bilgi</div></Rise>
          <Rise at={L + 1.0}><div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 64, color: C.amber }}>& Yerinde Görmek İçin</div></Rise>
        </div>
        <div style={{ marginTop: 70, position: "relative", overflow: "hidden", borderRadius: 999, transform: `scale(${pr(t, L + 2.2, L + 2.8) * pulse})`, background: `linear-gradient(90deg, ${C.amber}, ${C.amberDeep})`, boxShadow: GLOW, padding: "30px 56px", display: "flex", alignItems: "center", gap: 22 }}>
          <Icon n="phone" size={60} color={C.night} sw={2.2} />
          <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 68, color: C.night, letterSpacing: 1 }}>{PHONE}</span>
          {t > 2.6 && <div style={{ position: "absolute", top: 0, bottom: 0, width: 140, left: `${-20 + sweep * 140}%`, background: "linear-gradient(90deg, transparent, rgba(255,255,255,.7), transparent)", transform: "skewX(-20deg)" }} />}
        </div>
        <Rise at={L + 3.2} style={{ marginTop: 50 }}>
          <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 40, letterSpacing: 12, color: C.mist }}>ONUR PARK LIFE · İSTANBUL</div>
        </Rise>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ===================================================== persistent chrome */
const LABEL: Record<string, string> = {
  hook: "ONUR PARK LIFE", ready: "EŞYALI 2+1", living: "SALON", kitchen: "MUTFAK", bed: "YATAK ODASI",
  bath: "BANYO", site: "SİTE", amen: "SOSYAL ALAN", invest: "FIRSAT",
};
const Chrome: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const endAt = SC.end.from;
  if (f >= endAt + OVER) return null;
  const keys = Object.keys(LABEL);
  let cur = 0;
  keys.forEach((k, i) => { if (f >= SC[k].from) cur = i; });
  const intro = pr(t, 0.3, 1.2);
  const prog = f / endAt;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* glowing cove frame */}
      <div style={{ position: "absolute", inset: 22, borderRadius: 34, border: `3px solid rgba(255,185,56,${0.75 * intro})`, boxShadow: `0 0 22px rgba(255,170,40,${0.5 * intro}), inset 0 0 22px rgba(255,170,40,${0.25 * intro})` }} />
      {/* logo top-left */}
      <div style={{ position: "absolute", left: 52, top: 52, padding: "14px 22px", borderRadius: 22, background: "rgba(11,20,48,.6)", backdropFilter: "blur(10px)", opacity: intro }}>
        <Img src={O("r/logo_light.png")} style={{ width: 170, display: "block" }} />
      </div>
      {/* room index top-right */}
      <div style={{ position: "absolute", right: 56, top: 70, textAlign: "right", opacity: intro }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, letterSpacing: 6, color: C.amber }}>{String(cur + 1).padStart(2, "0")} / {String(keys.length).padStart(2, "0")}</div>
        <div key={cur} style={{ fontFamily: SANS, fontWeight: 600, fontSize: 30, letterSpacing: 4, color: C.ivory, marginTop: 4 }}>{LABEL[keys[cur]]}</div>
      </div>
      {/* LED progress strip */}
      <div style={{ position: "absolute", left: 60, right: 60, bottom: 70, height: 5, borderRadius: 5, background: "rgba(255,255,255,.18)" }}>
        <div style={{ width: `${prog * 100}%`, height: "100%", borderRadius: 5, background: C.amber, boxShadow: GLOW }} />
      </div>
      <div style={{ position: "absolute", left: 60, bottom: 96, fontFamily: SANS, fontWeight: 700, fontSize: 30, letterSpacing: 5, color: C.ivory, opacity: intro * 0.9 }}>
        {PHONE}
      </div>
    </AbsoluteFill>
  );
};

/* ================================================================= ROOT */
const SCENES: Record<string, React.FC> = { hook: Hook, ready: Ready, living: Living, kitchen: Kitchen, bed: Bed, bath: Bath, site: Site, amen: Amen, invest: Invest, end: End };

export const OnurPark: React.FC = () => {
  const total = ONUR_TOTAL;
  return (
    <AbsoluteFill style={{ background: C.night }}>
      {LINES.map(([k]) => {
        const S = SCENES[k];
        const sc = SC[k];
        return (
          <Sequence key={k} from={sc.from} durationInFrames={sc.dur + (k === "end" ? 0 : OVER)} name={k}>
            <Enter type={TR[k]}>
              <S />
            </Enter>
          </Sequence>
        );
      })}
      <Chrome />
      {LINES.map(([k]) => (
        <Sequence key={`a-${k}`} from={SC[k].from + s(SC[k].lead)} name={`vo-${k}`}>
          <Audio src={O(`vo/${SC[k].file}.mp3`)} volume={1} />
        </Sequence>
      ))}
      <Audio
        src={O("music.mp3")}
        volume={(f) => interpolate(f, [0, 20, total - 60, total - 5], [0, 0.17, 0.17, 0], cl)}
      />
    </AbsoluteFill>
  );
};
