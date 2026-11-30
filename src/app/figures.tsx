// Inline SVG illustrations: hero phone mock + the three setup guide figures. Server-safe, no hooks.
const L = "var(--lime)", B = "var(--bad)", T = "var(--text-secondary)", S = "var(--border-strong)";
const Dot = ({ x, y, c = L, r = 5 }: { x: number; y: number; c?: string; r?: number }) => <circle cx={x} cy={y} r={r} fill={c} />;
const Ln = ({ d, c = L, w = 4, dash }: { d: string; c?: string; w?: number; dash?: string }) => (
  <path d={d} stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" strokeDasharray={dash} />
);
const Tx = ({ x, y, children, c = T, s = 11, w = 500 }: { x: number; y: number; children: React.ReactNode; c?: string; s?: number; w?: number }) => (
  <text x={x} y={y} fill={c} fontSize={s} fontWeight={w} textAnchor="middle" fontFamily="var(--font-fa)">{children}</text>
);

export function HeroPhone() {
  return (
    <svg viewBox="0 0 280 560" role="img" aria-label="پیش‌نمایش شمارش پوش‌آپ با دوربین">
      <defs><linearGradient id="hp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1b2128" /><stop offset="1" stopColor="#0b0d10" /></linearGradient></defs>
      <rect width="280" height="560" fill="url(#hp)" />
      <path d="M0 520 L280 520" stroke={S} strokeDasharray="4 6" />
      <rect x="64" y="22" width="152" height="36" rx="18" fill="oklch(89% .21 128 / .16)" />
      <Tx x={140} y={45} c={L} s={14} w={700}>✓ فرم عالی</Tx>
      <Tx x={140} y={140} c="#fff" s={84} w={800}>۱۲</Tx>
      <Tx x={140} y={168} s={13}>تکرار معتبر</Tx>
      <Ln d="M80 400 L200 400" w={5} /><Ln d="M80 400 L62 455 L70 508" /><Ln d="M200 400 L218 455 L210 508" />
      <Ln d="M80 400 L115 275 L130 160" /><Ln d="M200 400 L165 275 L150 160" /><Ln d="M115 275 L165 275" w={3} />
      {[[80, 400], [200, 400], [62, 455], [218, 455], [70, 508], [210, 508], [115, 275], [165, 275], [130, 160], [150, 160]].map(([x, y]) => <Dot key={`${x}-${y}`} x={x} y={y} />)}
      <circle cx="140" cy="438" r="20" fill="none" stroke={L} strokeWidth="3" />
      <rect x="222" y="425" width="46" height="24" rx="12" fill="#0b0d10" stroke={L} /><Tx x={245} y={442} c={L} s={12} w={700}>۹۰°</Tx>
    </svg>
  );
}

export function PhoneSetupFig() {
  return (
    <svg viewBox="0 0 240 160" role="img" aria-label="جای‌گذاری گوشی روی زمین رو‌به‌روی سر">
      <Ln d="M8 132 H232" c={S} w={2} />
      <rect x="18" y="70" width="14" height="62" rx="3" fill="var(--surface-muted)" stroke={L} strokeWidth="2" /><Dot x={25} y={78} r={2} />
      <Ln d="M40 52 H118" c={T} w={1.5} dash="3 4" /><Ln d="M40 46 V58 M118 46 V58" c={T} w={1.5} />
      <Tx x={79} y={42}>۱٫۵ تا ۲ متر</Tx>
      <circle cx="112" cy="98" r="10" fill="none" stroke={L} strokeWidth="3" />
      <Ln d="M124 108 L206 128" /><Ln d="M126 106 V132" /><Ln d="M32 100 L100 98" c={L} w={1.5} dash="2 4" />
      <Tx x={120} y={154}>گوشی عمودی، لنز رو‌به‌روی سرت</Tx>
    </svg>
  );
}

export function HandsFig() {
  return (
    <svg viewBox="0 0 240 160" role="img" aria-label="جای دست‌ها زیر شانه‌ها">
      <circle cx="120" cy="20" r="12" fill="none" stroke={L} strokeWidth="3" />
      <Ln d="M72 44 H168" /><Ln d="M72 44 V104 M168 44 V104" /><Ln d="M120 44 V150" c={S} w={3} />
      <rect x="62" y="96" width="20" height="26" rx="6" fill={L} /><rect x="158" y="96" width="20" height="26" rx="6" fill={L} />
      <Ln d="M72 40 V125 M168 40 V125" c={T} w={1} dash="3 4" />
      <Tx x={120} y={72}>هم‌عرض شانه</Tx><Tx x={34} y={112}>مچ زیر شانه</Tx><Tx x={206} y={112}>انگشت‌ها رو‌به‌جلو</Tx>
    </svg>
  );
}

function Plank({ y, hip, c }: { y: number; hip: number; c: string }) {
  return (
    <g>
      <Ln d={`M30 ${y} H220`} c={S} w={1.5} />
      <circle cx="46" cy={y - 38} r="7" fill="none" stroke={c} strokeWidth="3" />
      <Ln d={`M58 ${y - 32} L128 ${y - hip} L206 ${y - 4}`} c={c} /><Ln d={`M62 ${y} V${y - 32}`} c={c} />
    </g>
  );
}
export function BodyLineFig() {
  return (
    <svg viewBox="0 0 240 160" role="img" aria-label="بدن صاف از سر تا پاشنه">
      <Plank y={64} hip={18} c={L} /><Tx x={196} y={30} c={L} s={13} w={700}>✓ صاف</Tx>
      <Plank y={140} hip={8} c={B} /><Tx x={196} y={106} c={B} s={13} w={700}>✗ کمر افتاده</Tx>
    </svg>
  );
}
