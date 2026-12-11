import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadCairo } from "@remotion/google-fonts/Cairo";
import { loadFont as loadMont } from "@remotion/google-fonts/Montserrat";

const { fontFamily: AR } = loadCairo("normal", { weights: ["500", "600", "700", "800", "900"], subsets: ["arabic", "latin"] });
const { fontFamily: LAT } = loadMont("normal", { weights: ["600", "700", "800", "900"], subsets: ["latin", "latin-ext"] });

const FPS = 30;
const W = 1080;
const s = (x: number) => Math.round(x * FPS);
const S = (n: string) => staticFile(`service/${n}`);
const A = (n: string) => S(`a/${n}`);

const C = {
  ivory: "#F7F2EA",
  sand: "#EADFCF",
  copper: "#A8683C",
  copperL: "#D6A06E",
  ink: "#1D1B19",
  ink2: "#2B2825",
  green: "#2F7D5B",
  white: "#FFFFFF",
  mute: "#8C8277",
};
const PHONE = "+90 534 878 42 22";
const NUMS: React.CSSProperties = { fontVariantNumeric: "lining-nums tabular-nums" };
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const inOut = Easing.bezier(0.65, 0, 0.35, 1);
const pr = (t: number, a: number, b: number, e: (x: number) => number = (x) => x) => interpolate(t, [a, b], [0, 1], { ...cl, easing: e });
const useT = () => useCurrentFrame() / FPS;
const SH = "0 4px 18px rgba(0,0,0,.45)";

/* ---------------------------------------------------------------- icons */
const ICONS: Record<string, React.ReactNode> = {
  building: <><path d="M4 21V5l8-3 8 3v16" /><path d="M9 21v-4h6v4M8 8h2M14 8h2M8 12h2M14 12h2" /></>,
  drop: <path d="M12 3s6 6.5 6 11a6 6 0 01-12 0c0-4.5 6-11 6-11z" />,
  bolt: <path d="M13 2L4 14h7l-1 8 9-12h-7z" />,
  flame: <path d="M12 2c1 4 6 6 6 12a6 6 0 01-12 0c0-3 2-5 3-7 0 2 1 3 2 3 0-3 0-5 1-8z" />,
  health: <><path d="M12 21s-8-5-8-11a5 5 0 0110-1 5 5 0 0110 1c0 6-8 11-8 11" transform="translate(-2 0)" /><path d="M10 10h4M12 8v4" /></>,
  tax: <><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M8 8h8M8 12h8M8 16h5" /></>,
  shield: <><path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z" /><path d="M8.5 12l2.5 2.5 4.5-5" /></>,
  report: <><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M8 17v-4M12 17V9M16 17v-6" /></>,
  bell: <><path d="M6 16V11a6 6 0 0112 0v5l2 2H4z" /><path d="M10 20a2 2 0 004 0" /></>,
  folder: <path d="M3 6h7l2 2h9v11H3z" />,
  chat: <><path d="M4 5h16v11H8l-4 4z" /><path d="M8 10h8" /></>,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" /></>,
  plane: <path d="M10 14L3 11l1-2 7 1 5-6h2l-2 7 5 1 1 2-6 0-3 6h-2l1-6z" />,
  layers: <><path d="M12 3l9 5-9 5-9-5z" /><path d="M3 13l9 5 9-5" /></>,
  alarm: <><circle cx="12" cy="13" r="7" /><path d="M12 9v4l3 2M5 4L2 7M19 4l3 3" /></>,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  phone: <path d="M5 3h4l2 5-2.5 1.5a11 11 0 006 6L16 13l5 2v4a2 2 0 01-2 2A16 16 0 013 5a2 2 0 012-2z" />,
  heart: <path d="M12 21s-8-5-8-11a5 5 0 019-3 5 5 0 019 3c0 6-8 11-8 11z" transform="scale(.9) translate(1.3 1)" />,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  eye: <><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>,
  lock: <><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 018 0v3" /></>,
};
const Icon: React.FC<{ n: string; size?: number; color?: string; sw?: number }> = ({ n, size = 40, color = C.copper, sw = 1.8 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">{ICONS[n]}</svg>
);

/* ---------------------------------------------------------------- primitives */
const Fade: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties; d?: number }> = ({ at, children, style, d = 0.4 }) => {
  const t = useT();
  return <div style={{ opacity: pr(t, at, at + d), ...style }}>{children}</div>;
};
const Txt: React.FC<{ size?: number; color?: string; weight?: number; children: React.ReactNode; style?: React.CSSProperties; shadow?: boolean }> = ({ size = 56, color = C.ink, weight = 800, children, style, shadow }) => (
  <div style={{ fontFamily: AR, fontWeight: weight, fontSize: size, color, lineHeight: 1.35, direction: "rtl", textShadow: shadow ? SH : undefined, ...NUMS, ...style }}>{children}</div>
);
const Pic: React.FC<{ src: string; len?: number; z?: [number, number]; ox?: [number, number]; dim?: number }> = ({ src, len = 6, z = [1.05, 1.15], ox = [50, 50], dim = 0 }) => {
  const t = useT();
  const p = pr(t, 0, len, Easing.inOut(Easing.sin));
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: C.ink }}>
      <Img src={A(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: `${interpolate(p, [0, 1], ox)}% 50%`, transform: `scale(${interpolate(p, [0, 1], z)})`, filter: `brightness(${1 - dim})` }} />
    </AbsoluteFill>
  );
};
const Label: React.FC<{ at: number; text: string; color?: string }> = ({ at, text, color = C.copper }) => (
  <Fade at={at} style={{ display: "flex", alignItems: "center", gap: 14, direction: "rtl" }}>
    <div style={{ width: 54, height: 3, background: color }} />
    <span style={{ fontFamily: AR, fontWeight: 700, fontSize: 32, color, letterSpacing: 1 }}>{text}</span>
  </Fade>
);

/* ---------------------------------------------------------------- transitions (soft) */
type Tr = "none" | "fade" | "push" | "rise";
const OVER = 14;
const Stage: React.FC<{ tr: Tr; dur: number; next?: Tr; children: React.ReactNode }> = ({ tr, dur, next, children }) => {
  const f = useCurrentFrame();
  let transform = "none";
  let opacity = 1;
  if (f < OVER && tr !== "none") {
    const p = interpolate(f, [0, OVER], [0, 1], { ...cl, easing: inOut });
    if (tr === "fade") opacity = p;
    if (tr === "push") transform = `translateX(${-(1 - p) * W}px)`;
    if (tr === "rise") transform = `translateY(${(1 - p) * 1920}px)`;
  } else if (next && f >= dur) {
    const p = interpolate(f, [dur, dur + OVER], [0, 1], { ...cl, easing: inOut });
    if (next === "push") transform = `translateX(${p * W}px)`;
    if (next === "rise") transform = `translateY(${-p * 600}px)`;
  }
  return <AbsoluteFill style={{ transform, opacity, overflow: "hidden" }}>{children}</AbsoluteFill>;
};

/* ================================================================ SCENES */

/** 1 — hook */
const Hook: React.FC = () => (
  <AbsoluteFill>
    <Pic src="aerial.jpg" len={5} z={[1.25, 1.12]} ox={[70, 40]} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(29,27,25,.35) 0%, rgba(29,27,25,.1) 35%, rgba(29,27,25,.85) 75%)" }} />
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 300, textAlign: "center", padding: "0 70px 300px" }}>
      <Fade at={0.3}><Txt size={104} color={C.white} weight={900} shadow>راحة بالك</Txt></Fade>
      <Fade at={0.7}><Txt size={104} color={C.copperL} weight={900} shadow>تبدأ من هنا</Txt></Fade>
      <Fade at={1.6} style={{ marginTop: 24 }}><Txt size={46} color={C.white} weight={600} shadow>امتلك عقارك في تركيا، واترك لنا مسؤولية متابعته</Txt></Fade>
    </AbsoluteFill>
  </AbsoluteFill>
);

/** 2 — the problem */
const PROBLEMS: [string, string][] = [["globe", "صعوبات اللغة"], ["plane", "عدم التواجد في تركيا"], ["layers", "تعدّد الجهات والمؤسسات"]];
const Problem: React.FC = () => (
  <AbsoluteFill>
    <Pic src="street.jpg" len={6} z={[1.1, 1.2]} ox={[30, 60]} dim={0.15} />
    <AbsoluteFill style={{ background: "rgba(29,27,25,.72)" }} />
    <AbsoluteFill style={{ justifyContent: "center", padding: "0 80px", gap: 26 }}>
      <Label at={0.1} text="تحديات المالك المقيم خارج تركيا" color={C.copperL} />
      {PROBLEMS.map(([ic, tx], i) => (
        <Fade key={tx} at={0.5 + i * 0.6} style={{ display: "flex", alignItems: "center", gap: 24, direction: "rtl", padding: "26px 30px", borderRadius: 24, background: "rgba(255,255,255,.07)", border: "1.5px solid rgba(214,160,110,.45)" }}>
          <Icon n={ic} size={54} color={C.copperL} />
          <Txt size={52} color={C.white} weight={700}>{tx}</Txt>
        </Fade>
      ))}
      <Fade at={2.6} style={{ marginTop: 22, display: "flex", alignItems: "center", gap: 18, direction: "rtl" }}>
        <Icon n="alarm" size={56} color="#E0826B" />
        <Txt size={46} color="#F0B3A3" weight={700}>تأخّر السداد = مستحقات متراكمة وغرامات يمكن تجنّبها</Txt>
      </Fade>
    </AbsoluteFill>
  </AbsoluteFill>
);

/** 3 — solution intro */
const Solution: React.FC = () => (
  <AbsoluteFill>
    <Pic src="living.jpg" len={4.5} z={[1.05, 1.15]} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(247,242,234,0) 30%, rgba(247,242,234,.92) 62%, rgba(247,242,234,1) 80%)" }} />
    <AbsoluteFill style={{ justifyContent: "flex-end", padding: "0 80px 300px", gap: 14 }}>
      <Label at={0.2} text="الحلّ من رفيق أوغلو" />
      <Fade at={0.4}><Txt size={86} weight={900}>باقة إدارة ومتابعة</Txt></Fade>
      <Fade at={0.7}><Txt size={86} weight={900} color={C.copper}>عقارك في تركيا</Txt></Fade>
      <Fade at={1.3}><Txt size={42} weight={600} color={C.mute}>نتابع عنك كل الالتزامات الدورية لعقارك</Txt></Fade>
    </AbsoluteFill>
  </AbsoluteFill>
);

/** 4 — services as a phone dashboard */
const SERVICES: [string, string, string][] = [
  ["building", "عائدات المجمّع السكني", "Aidat"],
  ["drop", "فواتير المياه", ""],
  ["bolt", "فواتير الكهرباء", ""],
  ["flame", "فواتير الغاز الطبيعي", ""],
  ["heart", "التأمين الصحي الحكومي", "SGK"],
  ["tax", "ضرائب البلدية والعقار", ""],
  ["shield", "تأمين الزلازل الإلزامي", "DASK"],
];
const Services: React.FC = () => {
  const t = useT();
  const step = 0.85;
  return (
    <AbsoluteFill style={{ background: C.ivory }}>
      <AbsoluteFill style={{ padding: "230px 70px 0" }}>
        <Label at={0.1} text="ما تشمله الباقة" />
        <Fade at={0.25}><Txt size={64} weight={900} style={{ marginTop: 6 }}>نتابع ونسدّد في المواعيد</Txt></Fade>
      </AbsoluteFill>
      {/* phone */}
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 520 }}>
        <div style={{ width: 860, borderRadius: 56, background: C.ink, padding: 22, boxShadow: "0 40px 90px rgba(29,27,25,.35)" }}>
          <div style={{ borderRadius: 40, background: C.white, padding: "26px 26px 16px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", direction: "rtl", paddingBottom: 14, borderBottom: `2px solid ${C.sand}` }}>
              <Txt size={34} weight={800}>متابعة عقارك</Txt>
              <span style={{ fontFamily: LAT, fontWeight: 700, fontSize: 26, color: C.mute }}>2026</span>
            </div>
            {SERVICES.map(([ic, name, tag], i) => {
              const at = 0.6 + i * step;
              const ok = pr(t, at + 0.45, at + 0.75);
              return (
                <div key={name} style={{ display: "flex", alignItems: "center", gap: 18, direction: "rtl", padding: "15px 4px", borderBottom: i < SERVICES.length - 1 ? `1px solid ${C.sand}` : undefined, opacity: pr(t, at, at + 0.35) }}>
                  <div style={{ width: 62, height: 62, borderRadius: 18, background: "#F4EBDF", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><Icon n={ic} size={36} /></div>
                  <div style={{ flex: 1 }}>
                    <Txt size={36} weight={700}>{name}</Txt>
                    {tag && <span style={{ fontFamily: LAT, fontWeight: 700, fontSize: 22, color: C.mute }}>{tag}</span>}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 16px", borderRadius: 999, background: `rgba(47,125,91,${0.12 * ok})`, opacity: ok }}>
                    <Icon n="check" size={26} color={C.green} sw={2.6} />
                    <span style={{ fontFamily: AR, fontWeight: 700, fontSize: 26, color: C.green }}>تمّت المتابعة</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 5 — extras */
const EXTRAS: [string, string, string][] = [
  ["report", "تقرير سنوي مفصّل", "بكل الفواتير والضرائب والمدفوعات"],
  ["bell", "تنبيه مسبق بالمستحقات", "قبل أي عملية دفع، بلا مفاجآت"],
  ["folder", "ملف خاص لكل عقار", "البيانات والتأمينات ومواعيد التجديد"],
  ["chat", "نتواصل نيابةً عنك", "مع الجهات المعنية وإدارة المجمّع"],
];
const Extras: React.FC = () => (
  <AbsoluteFill style={{ background: C.ink }}>
    <AbsoluteFill style={{ opacity: 0.22 }}><Pic src="garden.jpg" len={6} z={[1.2, 1.3]} ox={[40, 60]} /></AbsoluteFill>
    <AbsoluteFill style={{ padding: "240px 70px 0" }}>
      <Label at={0.1} text="خدمات إضافية للشفافية" color={C.copperL} />
      <Fade at={0.25}><Txt size={62} weight={900} color={C.white} style={{ marginTop: 6 }}>متابعة واضحة طوال العام</Txt></Fade>
    </AbsoluteFill>
    <AbsoluteFill style={{ paddingTop: 560, alignItems: "center" }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22, width: 940, direction: "rtl" }}>
        {EXTRAS.map(([ic, h, d], i) => (
          <Fade key={h} at={0.6 + i * 0.55} style={{ height: 420, borderRadius: 32, background: C.ivory, padding: 30, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
            <div style={{ width: 90, height: 90, borderRadius: 26, background: "#F1E4D3", display: "flex", alignItems: "center", justifyContent: "center" }}><Icon n={ic} size={52} /></div>
            <div>
              <Txt size={44} weight={900}>{h}</Txt>
              <Txt size={30} weight={600} color={C.mute}>{d}</Txt>
            </div>
          </Fade>
        ))}
      </div>
    </AbsoluteFill>
  </AbsoluteFill>
);

/** 6 — why us */
const WHY: [string, string][] = [
  ["heart", "راحة البال"],
  ["globe", "تجاوز حاجز اللغة"],
  ["alarm", "تجنّب غرامات التأخير"],
  ["eye", "متابعة مستمرة وشفافة"],
  ["clock", "توفير الوقت والسفر"],
  ["lock", "حماية استثمارك"],
];
const Why: React.FC = () => (
  <AbsoluteFill>
    <Pic src="garden.jpg" len={6} z={[1.1, 1.22]} ox={[60, 40]} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(29,27,25,.5) 0%, rgba(29,27,25,.25) 25%, rgba(29,27,25,.88) 50%)" }} />
    <AbsoluteFill style={{ padding: "240px 70px 0" }}>
      <Label at={0.1} text="لماذا رفيق أوغلو؟" color={C.copperL} />
    </AbsoluteFill>
    <AbsoluteFill style={{ justifyContent: "flex-end", padding: "0 80px 270px", gap: 18 }}>
      {WHY.map(([ic, tx], i) => (
        <Fade key={tx} at={0.4 + i * 0.4} style={{ display: "flex", alignItems: "center", gap: 22, direction: "rtl" }}>
          <div style={{ width: 70, height: 70, borderRadius: 999, border: `2px solid ${C.copperL}`, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon n={ic} size={38} color={C.copperL} /></div>
          <Txt size={52} weight={800} color={C.white} shadow>{tx}</Txt>
        </Fade>
      ))}
    </AbsoluteFill>
  </AbsoluteFill>
);

/** 7 — price */
const Price: React.FC = () => (
  <AbsoluteFill style={{ background: C.ivory }}>
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: 10, padding: "0 80px", textAlign: "center" }}>
      <Fade at={0.1}><Txt size={44} weight={700} color={C.mute}>رسوم الاشتراك السنوي</Txt></Fade>
      <Fade at={0.35} style={{ display: "flex", alignItems: "baseline", gap: 14, direction: "ltr" }}>
        <span style={{ fontFamily: LAT, fontWeight: 900, fontSize: 230, color: C.ink, lineHeight: 1, ...NUMS }}>600</span>
        <span style={{ fontFamily: LAT, fontWeight: 800, fontSize: 110, color: C.copper }}>$</span>
      </Fade>
      <Fade at={0.6}><Txt size={54} weight={800}>سنوياً لكل عقار</Txt></Fade>
      <Fade at={1.2} style={{ marginTop: 40, padding: "24px 30px", borderRadius: 24, background: C.white, border: `1.5px solid ${C.sand}` }}>
        <Txt size={30} weight={600} color={C.mute}>المبالغ المستحقة للجهات الحكومية ومزوّدي الخدمات وإدارة المجمّع يتحمّلها المالك، ويُبلَّغ بها قبل السداد</Txt>
      </Fade>
    </AbsoluteFill>
  </AbsoluteFill>
);

/** 8 — end */
const End: React.FC = () => (
  <AbsoluteFill>
    <Pic src="aerial.jpg" len={6} z={[1.15, 1.25]} ox={[30, 50]} dim={0.1} />
    <AbsoluteFill style={{ background: "rgba(29,27,25,.6)" }} />
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", padding: "0 70px", textAlign: "center" }}>
      <Fade at={0.1}><Txt size={70} weight={900} color={C.white} shadow>عقارك في أيدٍ أمينة</Txt></Fade>
      <Fade at={0.5}><Txt size={50} weight={700} color={C.copperL} shadow>حتى وإن كنت بعيداً عنه</Txt></Fade>
      <Fade at={1.1} style={{ marginTop: 56, padding: "40px 54px", borderRadius: 32, background: C.ivory }}>
        <Img src={A("logo_dark.png")} style={{ width: 500, display: "block" }} />
      </Fade>
      <Fade at={1.4} style={{ marginTop: 40, display: "flex", alignItems: "center", gap: 18, padding: "20px 40px", borderRadius: 20, background: C.copper }}>
        <Icon n="phone" size={50} color={C.white} sw={2.2} />
        <span style={{ fontFamily: LAT, fontWeight: 800, fontSize: 60, color: C.white, ...NUMS }}>{PHONE}</span>
      </Fade>
    </AbsoluteFill>
  </AbsoluteFill>
);

/* ================================================================ ROOT */
const DEF: { k: string; dur: number; tr: Tr; C: React.FC }[] = [
  { k: "hook", dur: 5.0, tr: "none", C: Hook },
  { k: "problem", dur: 6.0, tr: "fade", C: Problem },
  { k: "solution", dur: 4.4, tr: "push", C: Solution },
  { k: "services", dur: 7.6, tr: "rise", C: Services },
  { k: "extras", dur: 5.4, tr: "push", C: Extras },
  { k: "why", dur: 5.2, tr: "push", C: Why },
  { k: "price", dur: 4.4, tr: "rise", C: Price },
  { k: "end", dur: 5.0, tr: "fade", C: End },
];
const START: number[] = [];
let acc = 0;
for (const d of DEF) { START.push(acc); acc += d.dur; }
export const SERVICE_TOTAL = s(acc);

const Corner: React.FC = () => {
  const f = useCurrentFrame();
  const endAt = s(START[DEF.length - 1]);
  if (f >= endAt) return null;
  const o = interpolate(f, [4, 16], [0, 1], cl);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: o }}>
      <div style={{ position: "absolute", left: 40, top: 44, padding: "10px 16px", borderRadius: 16, background: "rgba(255,255,255,.96)", boxShadow: "0 8px 24px rgba(0,0,0,.18)" }}>
        <Img src={A("logo_dark.png")} style={{ width: 160, display: "block" }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 70, display: "flex", justifyContent: "center" }}>
        <span style={{ padding: "8px 22px", borderRadius: 12, background: "rgba(29,27,25,.78)", fontFamily: LAT, fontWeight: 800, fontSize: 38, color: C.white, ...NUMS }}>{PHONE}</span>
      </div>
    </AbsoluteFill>
  );
};

export const Service: React.FC = () => {
  const total = SERVICE_TOTAL;
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      {DEF.map((d, i) => (
        <Sequence key={d.k} from={s(START[i])} durationInFrames={s(d.dur) + (DEF[i + 1] && DEF[i + 1].tr !== "fade" ? OVER : 0) + (DEF[i + 1]?.tr === "fade" ? OVER : 0)} name={d.k}>
          <Stage tr={d.tr} dur={s(d.dur)} next={DEF[i + 1]?.tr}><d.C /></Stage>
        </Sequence>
      ))}
      <Corner />
      {/* light sound design only */}
      {DEF.slice(1).map((d, i) => (
        <Sequence key={`w${i}`} from={Math.max(0, s(START[i + 1]) - 6)} durationInFrames={s(1.5)}>
          <Audio src={S(d.tr === "fade" ? "shimmer.wav" : "whoosh.wav")} volume={0.12} />
        </Sequence>
      ))}
      <Audio src={S("music.mp3")} volume={(f) => interpolate(f, [0, 15, total - 45, total - 4], [0, 0.55, 0.55, 0], cl)} />
    </AbsoluteFill>
  );
};
