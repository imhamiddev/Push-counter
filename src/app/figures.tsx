// Inline SVG illustrations. No emoji, no text glyphs: marks are drawn as paths. Server-safe, no hooks.
const P = "var(--mat)", G = "var(--border-strong)", T = "var(--text-secondary)", OK = "var(--ok)", BAD = "var(--bad)";
const Ln = ({ d, c = P, w = 4, dash }: { d: string; c?: string; w?: number; dash?: string }) => (
  <path d={d} stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" strokeDasharray={dash} />
);
const Tx = ({ x, y, children, c = T, s = 11, w = 600 }: { x: number; y: number; children: React.ReactNode; c?: string; s?: number; w?: number }) => (
  <text x={x} y={y} fill={c} fontSize={s} fontWeight={w} textAnchor="middle" fontFamily="var(--font-fa)">{children}</text>
);
const Mark = ({ x, y, ok }: { x: number; y: number; ok: boolean }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r="11" fill={ok ? OK : BAD} />
    <path d={ok ? "M-5 0.5 L-1.5 4 L5 -3.5" : "M-4 -4 L4 4 M4 -4 L-4 4"} stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </g>
);

/** Hero: a tall camera frame where the skeleton does a slow rep. Animation lives in landing.css. */
export function HeroFrame() {
  const joints: [number, number, string][] = [[90, 380, "sh"], [190, 380, "sh"], [66, 448, "el"], [214, 448, "el"], [70, 508, ""], [210, 508, ""], [115, 275, ""], [165, 275, ""], [130, 160, ""], [150, 160, ""]];
  return (
    <svg viewBox="0 0 280 560" role="img" aria-label="دوربین، اسکلت بدن را هنگام پوش‌آپ نشان می‌دهد و تکرار را می‌شمارد" className="frame-svg">
      <rect width="280" height="560" fill="#0B1240" />
      <path d="M40 560 L112 300 M240 560 L168 300" stroke="#FFD60A" strokeWidth="3" strokeDasharray="10 12" opacity=".55" />
      <rect x="62" y="22" width="156" height="38" rx="12" fill="#12B76A" />
      <path d="M82 41 L88 47 L98 35" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <text x="162" y="47" fill="#fff" fontSize="15" fontWeight="800" textAnchor="middle" fontFamily="var(--font-fa)">فرم درست</text>
      <text x="140" y="146" fill="#fff" fontSize="84" fontWeight="900" textAnchor="middle" fontFamily="var(--font-fa)">۱۲</text>
      <g stroke="#12B76A" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path className="lm-sh" d="M90 380 L190 380" /><path className="lm-al" d="M90 380 L66 448 L70 508" /><path className="lm-ar" d="M190 380 L214 448 L210 508" />
        <path className="lm-tl" d="M90 380 L115 275 L130 160" /><path className="lm-tr" d="M190 380 L165 275 L150 160" /><path d="M115 275 L165 275" strokeWidth="3" />
      </g>
      {joints.map(([x, y, k]) => <circle key={`${x}${y}`} className={k ? `lm-j lm-${k}${x < 140 ? "-l" : "-r"}` : undefined} cx={x} cy={y} r="6.5" fill="#fff" stroke="#12B76A" strokeWidth="3" />)}
      <circle className="lm-head" cx="140" cy="438" r="20" fill="none" stroke="#12B76A" strokeWidth="3" />
      <g fontFamily="var(--font-fa)" fontWeight="800" fontSize="13" textAnchor="middle">
        <rect x="224" y="420" width="46" height="26" rx="8" fill="#FFD60A" />
        <text className="ang-up" x="247" y="438" fill="#0F1A55">۱۷۰°</text><text className="ang-dn" x="247" y="438" fill="#0F1A55">۹۰°</text>
      </g>
    </svg>
  );
}

export function PhoneSetupFig() {
  return (
    <svg viewBox="0 0 240 160" role="img" aria-label="گوشی عمودی روی زمین، روبه‌روی سر">
      <Ln d="M8 132 H232" c={G} w={2} />
      <rect x="18" y="70" width="14" height="62" rx="3" fill="var(--surface-muted)" stroke={P} strokeWidth="2.5" /><circle cx="25" cy="78" r="2.2" fill={P} />
      <Ln d="M40 52 H118 M40 46 V58 M118 46 V58" c={T} w={1.5} />
      <Tx x={79} y={40}>۱٫۵ تا ۲ متر</Tx>
      <circle cx="112" cy="98" r="10" fill="none" stroke={P} strokeWidth="3.5" />
      <Ln d="M124 108 L206 128 M126 106 V132" w={4} /><Ln d="M34 96 L100 97" c={P} w={1.5} dash="2 5" />
    </svg>
  );
}

export function HandsFig() {
  return (
    <svg viewBox="0 0 240 160" role="img" aria-label="دست‌ها هم‌عرض شانه، مچ‌ها زیر شانه‌ها">
      <circle cx="120" cy="20" r="12" fill="none" stroke={P} strokeWidth="3.5" />
      <Ln d="M72 44 H168 M72 44 V104 M168 44 V104" /><Ln d="M120 44 V150" c={G} w={3} />
      <rect x="62" y="96" width="20" height="28" rx="6" fill={P} /><rect x="158" y="96" width="20" height="28" rx="6" fill={P} />
      <Ln d="M72 40 V132 M168 40 V132" c={T} w={1} dash="3 4" />
      <Tx x={120} y={74}>هم‌عرض شانه</Tx><Tx x={34} y={140}>مچ زیر شانه</Tx><Tx x={206} y={140}>انگشت‌ها رو به جلو</Tx>
    </svg>
  );
}

function Plank({ y, hip, c }: { y: number; hip: number; c: string }) {
  return (
    <g>
      <Ln d={`M30 ${y} H220`} c={G} w={1.5} />
      <circle cx="46" cy={y - 38} r="7" fill="none" stroke={c} strokeWidth="3.5" />
      <Ln d={`M58 ${y - 32} L128 ${y - hip} L206 ${y - 4}`} c={c} /><Ln d={`M62 ${y} V${y - 32}`} c={c} />
    </g>
  );
}
export function BodyLineFig() {
  return (
    <svg viewBox="0 0 240 160" role="img" aria-label="بدن صاف از سر تا پاشنه، در برابر کمر افتاده">
      <Plank y={64} hip={18} c={OK} /><Mark x={214} y={30} ok /><Tx x={168} y={34} c={OK} s={12} w={800}>صاف</Tx>
      <Plank y={140} hip={8} c={BAD} /><Mark x={214} y={106} ok={false} /><Tx x={160} y={110} c={BAD} s={12} w={800}>کمر افتاده</Tx>
    </svg>
  );
}
