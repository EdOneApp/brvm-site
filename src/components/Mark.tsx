export default function Mark({ id = "m", className = "mark" }: { id?: string; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <linearGradient id={`xg${id}`} x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#ff8a3d" /><stop offset="1" stopColor="#ffb27a" /></linearGradient>
        <linearGradient id={`xi${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#a59cff" /><stop offset="1" stopColor="#5a4bf0" /></linearGradient>
      </defs>
      <rect x="3" y="3" width="94" height="94" rx="26" fill="#10131f" stroke="rgba(236,232,255,.16)" strokeWidth="2" />
      <path className="sb" d="M30 28 L70 72" stroke={`url(#xi${id})`} strokeWidth="11" strokeLinecap="round" fill="none" />
      <path className="sa" d="M28 72 L66 30" stroke={`url(#xg${id})`} strokeWidth="11" strokeLinecap="round" fill="none" />
      <path d="M56 28 H70 V42" stroke="#ffb27a" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <circle className="dot" cx="50" cy="50" r="6.5" fill="#f3efe6" />
    </svg>
  );
}
