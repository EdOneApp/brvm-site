export default function Mark({ id = "m", className = "mark" }: { id?: string; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <linearGradient id={`xg${id}`} x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#d8b36a" /><stop offset="1" stopColor="#f0d49a" /></linearGradient>
        <linearGradient id={`xi${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#5cd6a6" /><stop offset="1" stopColor="#0f6e52" /></linearGradient>
      </defs>
      <rect x="3" y="3" width="94" height="94" rx="26" fill="#0f211b" stroke="rgba(232,240,235,.16)" strokeWidth="2" />
      <path className="sb" d="M30 28 L70 72" stroke={`url(#xi${id})`} strokeWidth="11" strokeLinecap="round" fill="none" />
      <path className="sa" d="M28 72 L66 30" stroke={`url(#xg${id})`} strokeWidth="11" strokeLinecap="round" fill="none" />
      <path d="M56 28 H70 V42" stroke="#f0d49a" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <circle className="dot" cx="50" cy="50" r="6.5" fill="#f4efe3" />
    </svg>
  );
}
