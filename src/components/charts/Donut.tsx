export type Slice = { label: string; value: number; color: string };
export default function Donut({ slices, size = 200, label, sub }: { slices: Slice[]; size?: number; label?: string; sub?: string }) {
  const total = slices.reduce((s, x) => s + x.value, 0) || 1;
  const r = 70, c = 2 * Math.PI * r;
  let acc = 0;
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} role="img" aria-label={label}>
      <circle cx="100" cy="100" r={r} fill="none" stroke="var(--surface-3)" strokeWidth="26" />
      {slices.map(s => {
        const len = (s.value / total) * c, off = c - acc; acc += len;
        return <circle key={s.label} cx="100" cy="100" r={r} fill="none" stroke={s.color} strokeWidth="26" strokeDasharray={`${Math.max(0, len - 1.5)} ${c}`} strokeDashoffset={off} transform="rotate(-90 100 100)" />;
      })}
      {label && <text x="100" y="98" textAnchor="middle" fill="var(--text)" style={{ font: "600 22px var(--f-mono)" }}>{label}</text>}
      {sub && <text x="100" y="120" textAnchor="middle" fill="var(--muted)" style={{ font: "500 10px var(--f-mono)", letterSpacing: ".08em" }}>{sub}</text>}
    </svg>
  );
}
