import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { loadFont as loadCairo } from "@remotion/google-fonts/Cairo";
import { loadFont as loadMont } from "@remotion/google-fonts/Montserrat";

const { fontFamily: AR } = loadCairo("normal", { weights: ["600", "700", "800", "900"], subsets: ["arabic", "latin"] });
const { fontFamily: LAT } = loadMont("normal", { weights: ["600", "700", "800", "900"], subsets: ["latin", "latin-ext"] });

const FPS = 30;
const W = 1080;
const H = 1920;
const s = (x: number) => Math.round(x * FPS);
const K = (n: string) => staticFile(`kayasehir/${n}`);
const A = (n: string) => K(`a/${n}`);

const ORANGE = "#FF6A13";
const ORANGE_L = "#FFB27A";
const YELLOW = "#FFD23F";
const WHITE = "#FFFFFF";
const PHONE = "+90 534 878 42 22";
const NUMS: React.CSSProperties = { fontVariantNumeric: "lining-nums tabular-nums" };

const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const inOut = Easing.bezier(0.65, 0, 0.35, 1);
const pr = (t: number, a: number, b: number, e: (x: number) => number = Easing.out(Easing.cubic)) => interpolate(t, [a, b], [0, 1], { ...cl, easing: e });
const useT = () => useCurrentFrame() / FPS;
const SHADOW = "0 4px 18px rgba(0,0,0,.55), 0 2px 4px rgba(0,0,0,.5)";

/* ------------------------------------------------------------- media */
const Vid: React.FC<{ src: string; rate?: number; from?: number; z?: [number, number]; len?: number }> = ({ src, rate = 1, from = 0, z = [1, 1], len = 6 }) => {
  const t = useT();
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      <OffthreadVideo src={K(src)} muted playbackRate={rate} startFrom={s(from)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${interpolate(t, [0, len], z, cl)})` }} />
    </AbsoluteFill>
  );
};
const Pic: React.FC<{ src: string; len?: number; z?: [number, number]; ox?: [number, number]; oy?: [number, number]; origin?: string }> = ({ src, len = 5, z = [1.05, 1.15], ox = [50, 50], oy = [50, 50], origin = "50% 50%" }) => {
  const t = useT();
  const p = pr(t, 0, len, Easing.inOut(Easing.sin));
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      <Img src={src.startsWith("up/") ? K(src) : A(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: `${interpolate(p, [0, 1], ox)}% ${interpolate(p, [0, 1], oy)}%`, transform: `scale(${interpolate(p, [0, 1], z)})`, transformOrigin: origin }} />
    </AbsoluteFill>
  );
};
const Grad: React.FC<{ top?: number; bottom?: number }> = ({ top = 0.45, bottom = 0.6 }) => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(0,0,0,${top}) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 58%, rgba(0,0,0,${bottom}) 100%)` }} />
);

/* -------------------------------------------- static text (fade only) */
const T: React.FC<{ at: number; children: React.ReactNode; size?: number; color?: string; weight?: number; font?: string; style?: React.CSSProperties; out?: number }> = ({ at, children, size = 64, color = WHITE, weight = 800, font = AR, style, out }) => {
  const t = useT();
  const o = pr(t, at, at + 0.35, (x) => x) * (out !== undefined ? 1 - pr(t, out, out + 0.3, (x) => x) : 1);
  return <div style={{ fontFamily: font, fontWeight: weight, fontSize: size, color, lineHeight: 1.25, textShadow: SHADOW, opacity: o, direction: font === AR ? "rtl" : "ltr", ...NUMS, ...style }}>{children}</div>;
};

/* -------------------------------------------- map: road, park, parcel */
const ROAD = "M40 520 C 180 680, 330 860, 470 1000 S 760 1270, 1080 1520";
const PARCEL = "500,900 640,860 900,880 1010,940 1040,1160 940,1210 760,1150 590,1020";
const SiteMap: React.FC<{ road: number; park: number; parcel: number; area: number; z?: [number, number]; len?: number }> = ({ road, park, parcel, area, z = [1.0, 1.0], len = 7 }) => {
  const t = useT();
  const zoom = interpolate(t, [0, len], z, { ...cl, easing: Easing.inOut(Easing.sin) });
  const pulse = 0.65 + 0.35 * Math.sin(t * 6);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: "62% 52%" }}>
        <Img src={K("up/site_v.jpg")} style={{ width: W, height: H, objectFit: "cover" }} />
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <path d="M0 1080 C 120 1000, 280 1150, 420 1300 S 620 1560, 560 1920 L 0 1920 Z" fill={`rgba(120,220,150,${0.18 * park})`} stroke={`rgba(150,240,180,${0.95 * park})`} strokeWidth={5} strokeDasharray="16 12" />
          <path d={ROAD} fill="none" stroke={YELLOW} strokeWidth={12} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - road} />
          <polygon points={PARCEL} fill={`rgba(255,106,19,${(0.45 + 0.15 * pulse) * parcel})`} stroke={ORANGE_L} strokeWidth={6} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.min(1, parcel * 1.4)} style={{ filter: `drop-shadow(0 0 ${22 * parcel * pulse}px ${ORANGE})` }} />
        </svg>
        <div style={{ position: "absolute", left: 150, top: 650, transform: "rotate(47deg)", transformOrigin: "0 0", opacity: road }}>
          <span style={{ fontFamily: AR, fontWeight: 800, fontSize: 46, color: WHITE, textShadow: SHADOW, direction: "rtl" }}>شارع الاستقلال</span>
        </div>
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 70, top: 1300, opacity: park }}>
        <span style={{ fontFamily: AR, fontWeight: 800, fontSize: 48, color: WHITE, textShadow: SHADOW, direction: "rtl" }}>حديقة شاملار الطبيعية</span>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", opacity: area }}>
        <span style={{ fontFamily: LAT, fontWeight: 900, fontSize: 150, color: WHITE, textShadow: `0 0 30px rgba(255,106,19,.6), ${SHADOW}`, ...NUMS }}>8,000 m²</span>
      </div>
    </AbsoluteFill>
  );
};

/* --------------------------------------------------------- transitions */
type Tr = "cut" | "flash" | "push" | "zoom";
type Def = { k: string; dur: number; tr: Tr };
const OVER = 10;
const mk = (defs: Def[]) => {
  const SC: Record<string, { from: number; dur: number; tr: Tr; next?: Tr }> = {};
  let acc = 0;
  defs.forEach((d, i) => { SC[d.k] = { from: s(acc), dur: s(d.dur), tr: d.tr, next: defs[i + 1]?.tr }; acc += d.dur; });
  return { SC, total: s(acc) };
};
const Stage: React.FC<{ info: { dur: number; tr: Tr; next?: Tr }; children: React.ReactNode }> = ({ info, children }) => {
  const f = useCurrentFrame();
  let transform = "none";
  let opacity = 1;
  let flash = 0;
  if (f < OVER && info.tr !== "cut") {
    const p = interpolate(f, [0, OVER], [0, 1], { ...cl, easing: inOut });
    if (info.tr === "push") transform = `translateX(${-(1 - p) * W}px)`;
    if (info.tr === "zoom") { transform = `scale(${1.35 - 0.35 * p})`; opacity = p; }
    if (info.tr === "flash") flash = 1 - p;
  } else if (info.next && f >= info.dur) {
    const p = interpolate(f, [info.dur, info.dur + OVER], [0, 1], { ...cl, easing: inOut });
    if (info.next === "push") transform = `translateX(${p * W}px)`;
    if (info.next === "zoom") transform = `scale(${1 + 0.6 * p})`;
  }
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform, opacity }}>{children}</AbsoluteFill>
      {flash > 0.01 && <AbsoluteFill style={{ background: `rgba(255,255,255,${0.85 * flash})` }} />}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ chrome */
const Chrome: React.FC<{ until: number }> = ({ until }) => {
  const f = useCurrentFrame();
  if (f >= until) return null;
  const o = interpolate(f, [4, 14], [0, 1], cl);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: o }}>
      <div style={{ position: "absolute", left: 40, top: 44, padding: "10px 16px", borderRadius: 16, background: "rgba(255,255,255,.95)" }}>
        <Img src={A("logo_dark.png")} style={{ width: 160, display: "block" }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 70, textAlign: "center" }}>
        <span style={{ fontFamily: LAT, fontWeight: 800, fontSize: 44, color: WHITE, textShadow: SHADOW, ...NUMS }}>{PHONE}</span>
      </div>
    </AbsoluteFill>
  );
};
const EndCard: React.FC<{ line?: string }> = ({ line }) => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Pic src="sunset.jpg" len={4} z={[1.25, 1.3]} />
      <AbsoluteFill style={{ background: "rgba(0,0,0,.45)" }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: pr(t, 0, 0.4, (x) => x) }}>
        <div style={{ padding: "40px 54px", borderRadius: 30, background: "rgba(255,255,255,.97)" }}>
          <Img src={A("logo_dark.png")} style={{ width: 520, display: "block" }} />
        </div>
        {line && <div style={{ marginTop: 50, fontFamily: AR, fontWeight: 800, fontSize: 56, color: WHITE, textShadow: SHADOW, direction: "rtl" }}>{line}</div>}
        <div style={{ marginTop: 30, fontFamily: LAT, fontWeight: 900, fontSize: 78, color: WHITE, textShadow: SHADOW, ...NUMS }}>{PHONE}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
const Sfx: React.FC<{ at: number; n: "whoosh" | "impact" | "riser" | "shimmer"; v?: number }> = ({ at, n, v = 0.5 }) => (
  <Sequence from={Math.max(0, s(at))} durationInFrames={s(2)}>
    <Audio src={K(`sfx/${n}.wav`)} volume={v} />
  </Sequence>
);

/* ------------------------------------------------- shared scene bodies */
const HookBody: React.FC<{ sub?: boolean }> = ({ sub = true }) => (
  <AbsoluteFill>
    <Vid src="d_forest.mp4" z={[1.2, 1.0]} len={4.5} />
    <Grad top={0.35} bottom={0.55} />
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 180 }}>
      <T at={0.15} size={130} weight={900}>باشاك شهير</T>
      {sub && <T at={0.9} size={60} weight={700} color={ORANGE_L}>فخامة السكن وسط الطبيعة</T>}
    </AbsoluteFill>
  </AbsoluteFill>
);
const BuildBody: React.FC<{ rate?: number; textAt?: number }> = ({ rate = 1.08, textAt = 3.6 }) => (
  <AbsoluteFill>
    <Vid src="v_build.mp4" rate={rate} />
    <Grad top={0.3} bottom={0.65} />
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 220 }}>
      <T at={textAt} size={72} weight={900}>4 مبانٍ بـ 5 طوابق فقط</T>
      <T at={textAt + 0.4} size={56} weight={800} color={ORANGE_L}>79 شقة و 9 محلات تجارية</T>
    </AbsoluteFill>
  </AbsoluteFill>
);
const InteriorBody: React.FC<{ rate?: number; textAt?: number }> = ({ rate = 1.45, textAt = 2.9 }) => (
  <AbsoluteFill>
    <Vid src="v_interior.mp4" rate={rate} />
    <Grad top={0.3} bottom={0.65} />
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 220 }}>
      <T at={textAt} size={68} weight={900} font={LAT}>2+1 · 2+1 Dublex · 3+1</T>
      <T at={textAt + 0.35} size={54} weight={800} color={ORANGE_L}>أسقف مرتفعة وبلكونات واسعة</T>
    </AbsoluteFill>
  </AbsoluteFill>
);
const LOC: [string, string][] = [
  ["مترو كايا شهير M3", "3 كم"],
  ["مستشفى تشام وساكورا", "10–15 د"],
  ["Metroway · Kayaşehir Mall", "10 د"],
  ["Mall of Istanbul", "15–20 د"],
  ["مطار إسطنبول", "20–30 د"],
];
const LocList: React.FC<{ at: number[] }> = ({ at }) => (
  <AbsoluteFill style={{ justifyContent: "flex-end", padding: "0 70px", paddingBottom: 200, gap: 6 }}>
    {LOC.map(([n, d], i) => (
      <T key={n} at={at[i]} size={44} weight={800} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 20 }}>
        <span style={{ display: "flex", alignItems: "center", gap: 14 }}><span style={{ width: 14, height: 14, borderRadius: 7, background: ORANGE, boxShadow: `0 0 12px ${ORANGE}` }} />{n}</span>
        <span style={{ color: ORANGE_L }}>{d}</span>
      </T>
    ))}
  </AbsoluteFill>
);

/* =========================================================================
   VIDEO A — Arabic voice-over, ≤ 40 s
   ========================================================================= */
const A_DEF: Def[] = [
  { k: "hook", dur: 4.3, tr: "cut" },
  { k: "map", dur: 7.6, tr: "zoom" },
  { k: "build", dur: 6.1, tr: "cut" },
  { k: "interior", dur: 4.6, tr: "flash" },
  { k: "amen", dur: 4.8, tr: "push" },
  { k: "loc", dur: 6.2, tr: "flash" },
  { k: "invest", dur: 3.3, tr: "push" },
  { k: "end", dur: 3.0, tr: "flash" },
];
const TA = mk(A_DEF);
export const KAYA2_A_TOTAL = TA.total;

const A_SCENES: Record<string, React.FC> = {
  hook: () => <HookBody />,
  map: () => {
    const t = useT();
    return (
      <AbsoluteFill>
        {(() => { const fo = 1 - pr(t, 6.9, 7.5, (x) => x); return <SiteMap road={pr(t, 0.2, 1.4, inOut) * fo} park={pr(t, 0.9, 1.4, (x) => x) * fo} parcel={pr(t, 3.4, 4.6, inOut) * fo} area={pr(t, 5.3, 5.65, (x) => x) * fo} />; })()}
        <Grad top={0.3} bottom={0.3} />
      </AbsoluteFill>
    );
  },
  build: () => <BuildBody />,
  interior: () => <InteriorBody />,
  amen: () => (
    <AbsoluteFill>
      <Pic src="firepit.jpg" len={4.8} z={[1.25, 1.4]} ox={[42, 54]} />
      <Grad top={0.3} bottom={0.65} />
      <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 220, gap: 2 }}>
        <T at={0.15} size={70} weight={900}>جيم وفيتنس</T>
        <T at={1.15} size={70} weight={900}>ساونا وغرفة بخار</T>
        <T at={3.4} size={70} weight={900} color={ORANGE_L}>حمّام تركي</T>
      </AbsoluteFill>
    </AbsoluteFill>
  ),
  loc: () => (
    <AbsoluteFill>
      <Vid src="v_orbit.mp4" rate={1.05} />
      <Grad top={0.3} bottom={0.75} />
      <LocList at={[0.1, 3.0, 3.6, 4.2, 4.8]} />
    </AbsoluteFill>
  ),
  invest: () => (
    <AbsoluteFill>
      <Pic src="balcony.jpg" len={3.3} z={[1.2, 1.32]} ox={[60, 52]} />
      <Grad top={0.3} bottom={0.7} />
      <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 220 }}>
        <T at={0.1} size={66} weight={900}>تقسيط حتى 36 شهراً</T>
        <T at={0.45} size={56} weight={800} color={ORANGE_L}>التسليم يونيو 2028</T>
      </AbsoluteFill>
    </AbsoluteFill>
  ),
  end: () => <EndCard line="للأسعار وخطط الدفع تواصل معنا" />,
};
const VO_A: [string, string, number][] = [["hook", "l1", 0.3], ["map", "l2", 0.1], ["build", "l3", 0.1], ["amen", "l5", 0.15], ["loc", "l6", 0.1], ["invest", "invest", 0.1], ["end", "end", 0.3]];

export const Kaya2VO: React.FC = () => {
  const total = TA.total;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {A_DEF.map((d) => {
        const S = A_SCENES[d.k];
        const sc = TA.SC[d.k];
        return (
          <Sequence key={d.k} from={sc.from} durationInFrames={sc.dur + (sc.next && sc.next !== "cut" ? OVER : 0)} name={d.k}>
            <Stage info={sc}><S /></Stage>
          </Sequence>
        );
      })}
      <Chrome until={TA.SC.end.from} />
      {VO_A.map(([k, f, lead]) => (
        <Sequence key={`vo-${k}`} from={TA.SC[k].from + s(lead)}>
          <Audio src={K(`vo/${f}.mp3`)} />
        </Sequence>
      ))}
      {/* sound design like the references: booms on reveals, whooshes on moves */}
      <Sfx at={TA.SC.map.from / FPS - 0.3} n="whoosh" v={0.35} />
      <Sfx at={TA.SC.map.from / FPS + 3.4} n="riser" v={0.25} />
      <Sfx at={TA.SC.map.from / FPS + 5.3} n="impact" v={0.5} />
      <Sfx at={TA.SC.build.from / FPS + 1.6} n="impact" v={0.55} />
      <Sfx at={TA.SC.interior.from / FPS} n="impact" v={0.45} />
      <Sfx at={TA.SC.amen.from / FPS - 0.2} n="whoosh" v={0.35} />
      <Sfx at={TA.SC.loc.from / FPS} n="impact" v={0.4} />
      <Sfx at={TA.SC.invest.from / FPS - 0.2} n="whoosh" v={0.35} />
      <Sfx at={TA.SC.end.from / FPS} n="shimmer" v={0.4} />
      <Audio src={K("music_c.mp3")} volume={(f) => interpolate(f, [0, 12, total - 40, total - 4], [0, 0.18, 0.18, 0], cl)} />
    </AbsoluteFill>
  );
};

/* =========================================================================
   VIDEO B — music only, ≤ 40 s, more cinematic
   ========================================================================= */
const B_DEF: Def[] = [
  { k: "hook", dur: 3.4, tr: "cut" },
  { k: "map", dur: 5.2, tr: "zoom" },
  { k: "build", dur: 6.1, tr: "cut" },
  { k: "orbit", dur: 4.6, tr: "flash" },
  { k: "interior", dur: 4.6, tr: "flash" },
  { k: "life", dur: 4.2, tr: "push" },
  { k: "facts", dur: 3.6, tr: "flash" },
  { k: "end", dur: 3.6, tr: "flash" },
];
const TB = mk(B_DEF);
export const KAYA2_B_TOTAL = TB.total;

const LIFE = ["garden.jpg", "pergola.jpg", "firepit.jpg"];
const B_SCENES: Record<string, React.FC> = {
  hook: () => <HookBody />,
  map: () => {
    const t = useT();
    return (
      <AbsoluteFill>
        {(() => { const fo = 1 - pr(t, 4.5, 5.1, (x) => x); return <SiteMap road={pr(t, 0.1, 1.0, inOut) * fo} park={pr(t, 0.7, 1.1, (x) => x) * fo} parcel={pr(t, 1.6, 2.6, inOut) * fo} area={pr(t, 3.0, 3.3, (x) => x) * fo} />; })()}
        <Grad top={0.3} bottom={0.3} />
      </AbsoluteFill>
    );
  },
  build: () => <BuildBody textAt={3.8} />,
  orbit: () => (
    <AbsoluteFill>
      <Vid src="v_orbit.mp4" rate={1.35} />
      <Grad top={0.3} bottom={0.55} />
      <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 230 }}>
        <T at={0.6} size={64} weight={900}>مقابل حديقة شاملار الطبيعية</T>
      </AbsoluteFill>
    </AbsoluteFill>
  ),
  interior: () => <InteriorBody />,
  life: () => {
    const t = useT();
    const step = 4.2 / LIFE.length;
    return (
      <AbsoluteFill>
        {LIFE.map((im, i) => (t >= i * step - 0.01 && t < (i + 1) * step + 0.01 ? (
          <Sequence key={im} from={s(i * step)} durationInFrames={s(step) + 1}><Pic src={im} len={step} z={[1.15, 1.3]} ox={[45, 55]} /></Sequence>
        ) : null))}
        <Grad top={0.3} bottom={0.65} />
        <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 230 }}>
          <T at={0.2} size={64} weight={900}>جيم، ساونا، غرفة بخار</T>
          <T at={0.5} size={64} weight={900} color={ORANGE_L}>حمّام تركي</T>
        </AbsoluteFill>
      </AbsoluteFill>
    );
  },
  facts: () => (
    <AbsoluteFill>
      <Pic src="facade.jpg" len={3.6} z={[1.2, 1.3]} ox={[60, 54]} />
      <AbsoluteFill style={{ background: "rgba(0,0,0,.35)" }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: 18 }}>
        <T at={0.1} size={76} weight={900}>3 كم من مترو M3</T>
        <T at={0.5} size={76} weight={900}>تقسيط 36 شهراً</T>
        <T at={0.9} size={76} weight={900} color={ORANGE_L}>التسليم يونيو 2028</T>
      </AbsoluteFill>
    </AbsoluteFill>
  ),
  end: () => <EndCard line="لمزيد من التفاصيل تواصل معنا" />,
};

export const Kaya2Music: React.FC = () => {
  const total = TB.total;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {B_DEF.map((d) => {
        const S = B_SCENES[d.k];
        const sc = TB.SC[d.k];
        return (
          <Sequence key={d.k} from={sc.from} durationInFrames={sc.dur + (sc.next && sc.next !== "cut" ? OVER : 0)} name={d.k}>
            <Stage info={sc}><S /></Stage>
          </Sequence>
        );
      })}
      <Chrome until={TB.SC.end.from} />
      <Sfx at={0} n="riser" v={0.4} />
      <Sfx at={TB.SC.map.from / FPS - 0.3} n="whoosh" v={0.5} />
      <Sfx at={TB.SC.map.from / FPS + 1.6} n="riser" v={0.35} />
      <Sfx at={TB.SC.map.from / FPS + 3.0} n="impact" v={0.7} />
      <Sfx at={TB.SC.build.from / FPS + 1.6} n="impact" v={0.75} />
      <Sfx at={TB.SC.orbit.from / FPS} n="impact" v={0.6} />
      <Sfx at={TB.SC.interior.from / FPS} n="impact" v={0.6} />
      <Sfx at={TB.SC.life.from / FPS - 0.2} n="whoosh" v={0.5} />
      <Sfx at={TB.SC.life.from / FPS + 1.4 - 0.2} n="whoosh" v={0.4} />
      <Sfx at={TB.SC.life.from / FPS + 2.8 - 0.2} n="whoosh" v={0.4} />
      <Sfx at={TB.SC.facts.from / FPS} n="impact" v={0.6} />
      <Sfx at={TB.SC.end.from / FPS} n="shimmer" v={0.5} />
      <Audio src={K("music_c.mp3")} volume={(f) => interpolate(f, [0, 12, total - 40, total - 4], [0, 0.6, 0.6, 0], cl)} />
    </AbsoluteFill>
  );
};
