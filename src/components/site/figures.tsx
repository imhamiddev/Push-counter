import styles from "./figures.module.css";

/* Inline SVG illustrations drawn only with Arc palette colors. Server-safe, no hooks.
   Good vs bad is never color alone: good = solid line + check, bad = dashed line + cross. */
const INK = "#262931", SOFT = "#5b626d", LINE = "#d7d6d8", PAPER = "#f8f7f5", WHITE = "#ffffff";
const font = { fontFamily: "var(--font-body)" } as const;

const Ln = ({ d, c = INK, w = 3, dash }: { d: string; c?: string; w?: number; dash?: string }) => (
  <path d={d} stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" strokeDasharray={dash} />
);
const Tx = ({ x, y, children, c = SOFT, s = 11, w = 500, a = "middle" }: { x: number; y: number; children: React.ReactNode; c?: string; s?: number; w?: number; a?: "start" | "middle" | "end" }) => (
  <text x={x} y={y} fill={c} fontSize={s} fontWeight={w} textAnchor={a} style={font}>{children}</text>
);
const Mark = ({ x, y, ok }: { x: number; y: number; ok: boolean }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r="10" fill={ok ? INK : WHITE} stroke={INK} strokeWidth="1.5" />
    <path d={ok ? "M-4.5 0.5 L-1.5 3.5 L4.5 -3.5" : "M-3.5 -3.5 L3.5 3.5 M3.5 -3.5 L-3.5 3.5"} stroke={ok ? WHITE : INK} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </g>
);

/** Landing hero: a phone camera view where the skeleton performs a slow rep. Animation lives in figures.module.css. */
export function HeroFrame() {
  const joints: [number, number, string][] = [[90, 380, "sh"], [190, 380, "sh"], [66, 448, "el"], [214, 448, "el"], [70, 508, ""], [210, 508, ""], [115, 275, ""], [165, 275, ""], [130, 160, ""], [150, 160, ""]];
  return (
    <svg viewBox="0 0 280 560" role="img" aria-label="Phone camera view: a skeleton overlay tracks a push-up, shows good form and counts the rep" className={styles.frame}>
      <rect width="280" height="560" fill={INK} />
      <path d="M40 560 L112 300 M240 560 L168 300" stroke={PAPER} strokeWidth="1.5" strokeDasharray="6 10" opacity=".28" />
      <rect x="64" y="22" width="152" height="36" rx="14" fill={PAPER} />
      <path d="M84 40 L90 46 L100 34" stroke={INK} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <text x="156" y="45" fill={INK} fontSize="14" fontWeight="500" textAnchor="middle" style={font}>Good form</text>
      <text x="140" y="146" fill={PAPER} fontSize="84" fontWeight="400" textAnchor="middle" style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.03em" }}>12</text>
      <g stroke={PAPER} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path className={styles.sh} d="M90 380 L190 380" /><path className={styles.al} d="M90 380 L66 448 L70 508" /><path className={styles.ar} d="M190 380 L214 448 L210 508" />
        <path className={styles.tl} d="M90 380 L115 275 L130 160" /><path className={styles.tr} d="M190 380 L165 275 L150 160" /><path d="M115 275 L165 275" strokeWidth="2.5" />
      </g>
      {joints.map(([x, y, k]) => (
        <circle key={`${x}${y}`} className={k ? `${styles.joint} ${styles[`${k}${x < 140 ? "L" : "R"}`]}` : undefined} cx={x} cy={y} r="6" fill={WHITE} stroke={INK} strokeWidth="2" />
      ))}
      <circle className={styles.head} cx="140" cy="438" r="20" fill="none" stroke={PAPER} strokeWidth="2.5" />
      <g style={font} fontWeight="500" fontSize="12" textAnchor="middle">
        <rect x="216" y="422" width="52" height="26" rx="9" fill={WHITE} />
        <text className={styles.angUp} x="242" y="439" fill={INK}>170°</text>
        <text className={styles.angDn} x="242" y="439" fill={INK}>90°</text>
      </g>
    </svg>
  );
}

export function PhoneSetupFig() {
  return (
    <svg viewBox="0 0 240 160" role="img" aria-label="A phone standing upright on the floor, facing your head, about one and a half meters away">
      <Ln d="M8 132 H232" c={LINE} w={2} />
      <rect x="18" y="70" width="14" height="62" rx="4" fill={WHITE} stroke={INK} strokeWidth="2" /><circle cx="25" cy="78" r="2" fill={INK} />
      <Ln d="M40 52 H118 M40 46 V58 M118 46 V58" c={SOFT} w={1.5} />
      <Tx x={79} y={40}>1.5 to 2 m</Tx>
      <circle cx="112" cy="98" r="10" fill="none" stroke={INK} strokeWidth="3" />
      <Ln d="M124 108 L206 128 M126 106 V132" w={3} /><Ln d="M34 96 L100 97" c={SOFT} w={1.5} dash="2 5" />
    </svg>
  );
}

export function HandsFig() {
  return (
    <svg viewBox="0 0 240 160" role="img" aria-label="Hands shoulder-width apart, wrists directly under the shoulders">
      <circle cx="120" cy="20" r="12" fill="none" stroke={INK} strokeWidth="3" />
      <Ln d="M72 44 H168 M72 44 V104 M168 44 V104" /><Ln d="M120 44 V150" c={LINE} w={3} />
      <rect x="62" y="96" width="20" height="28" rx="6" fill={INK} /><rect x="158" y="96" width="20" height="28" rx="6" fill={INK} />
      <Ln d="M72 40 V132 M168 40 V132" c={SOFT} w={1} dash="3 4" />
      <Tx x={120} y={74}>Shoulder width</Tx><Tx x={6} y={146} a="start">Wrists under</Tx><Tx x={234} y={146} a="end">Fingers forward</Tx>
    </svg>
  );
}

function Plank({ y, hip, good }: { y: number; hip: number; good: boolean }) {
  const c = good ? INK : SOFT, dash = good ? undefined : "6 6";
  return (
    <g>
      <Ln d={`M30 ${y} H220`} c={LINE} w={1.5} />
      <circle cx="46" cy={y - 38} r="7" fill="none" stroke={c} strokeWidth="3" />
      <Ln d={`M58 ${y - 32} L128 ${y - hip} L206 ${y - 4}`} c={c} dash={dash} /><Ln d={`M62 ${y} V${y - 32}`} c={c} />
    </g>
  );
}
export function BodyLineFig() {
  return (
    <svg viewBox="0 0 240 160" role="img" aria-label="A straight line from head to heels on the left, a sagging back on the right marked as wrong">
      <Plank y={64} hip={18} good /><Mark x={216} y={26} ok /><Tx x={176} y={30} c={INK} s={12} a="end">Straight</Tx>
      <Plank y={140} hip={8} good={false} /><Mark x={216} y={102} ok={false} /><Tx x={176} y={106} c={INK} s={12} a="end">Sagging</Tx>
    </svg>
  );
}
