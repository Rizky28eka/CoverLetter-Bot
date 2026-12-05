import Link from "next/link";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className={`inline-flex items-center gap-2 text-lg font-bold tracking-tight ${light ? "text-white" : "text-navy"}`}>
      <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
        <rect width="22" height="22" rx="7" fill="var(--color-iris)" />
        <path d="M6 5.5v11h10" stroke="#fff" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="14.5" cy="7.5" r="2" fill="#fff" />
      </svg>
      lamaran
    </Link>
  );
}

const ICONS = {
  doc: ["11111..", "1...11.", "1.....1", "1.111.1", "1.....1", "1.111.1", "1111111"],
  target: ["..111..", ".1...1.", "1..1..1", "1.111.1", "1..1..1", ".1...1.", "..111.."],
  mail: ["1111111", "11...11", "1.1.1.1", "1..1..1", "1.....1", "1.....1", "1111111"],
  list: ["11.1111", ".......", "11.1111", ".......", "11.1111", ".......", "11.1111"],
  user: ["..111..", "..1.1..", "..111..", ".......", ".11111.", "1.....1", "1.....1"],
  shield: ["1111111", "1..1..1", "1..1..1", "1..1..1", ".1.1.1.", "..111..", "...1..."],
} as const;

export type IconName = keyof typeof ICONS;

/** Ikon titik-titik, ciri visual design system ini. */
export function DotIcon({ name, className = "" }: { name: IconName; className?: string }) {
  return (
    <svg width="34" height="34" viewBox="0 0 28 28" className={className} fill="currentColor" aria-hidden="true">
      {ICONS[name].flatMap((row, y) => Array.from(row, (c, x) => (c === "1" ? <circle key={`${x}-${y}`} cx={x * 4 + 2} cy={y * 4 + 2} r="1.35" /> : null)))}
    </svg>
  );
}

export function Clouds({ className = "" }: { className?: string }) {
  const puffs = [[40, 120, 70], [140, 100, 95], [260, 135, 70], [360, 90, 85], [470, 125, 90], [600, 105, 70], [700, 135, 95], [830, 95, 80], [940, 130, 85], [1060, 100, 100], [1180, 135, 80]];
  return (
    <svg className={`drift pointer-events-none absolute inset-x-[-3%] bottom-0 w-[106%] ${className}`} viewBox="0 0 1200 160" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <filter id="soft" x="-10%" y="-40%" width="120%" height="180%"><feGaussianBlur stdDeviation="7" /></filter>
      </defs>
      <g fill="#c3cbff" opacity=".7" filter="url(#soft)">{puffs.map(([x, y, r]) => <circle key={x} cx={x + 45} cy={y - 14} r={r * 0.8} />)}</g>
      <g fill="var(--color-paper)" filter="url(#soft)">{puffs.map(([x, y, r]) => <circle key={x} cx={x} cy={y + 34} r={r * 0.85} />)}<rect y="140" width="1200" height="40" /></g>
    </svg>
  );
}
