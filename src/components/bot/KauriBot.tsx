/** Kauri, le robot de Xofa : un petit écran-visage qui affiche une courbe, une antenne en forme de cauri. */
export default function KauriBot({ mood = "idle" }: { mood?: "idle" | "talk" | "happy" }) {
  return (
    <svg className={`kbot is-${mood}`} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="kb-body" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#a59cff" /><stop offset="1" stopColor="#3d32c9" /></linearGradient>
        <linearGradient id="kb-k" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#ff8a3d" /><stop offset="1" stopColor="#ffb27a" /></linearGradient>
      </defs>
      <line x1="32" y1="10" x2="32" y2="4" stroke="#a59cff" strokeWidth="2" strokeLinecap="round" />
      <ellipse className="antenna" cx="32" cy="4" rx="4" ry="2.6" fill="url(#kb-k)" />
      <rect x="9" y="10" width="46" height="34" rx="14" fill="url(#kb-body)" />
      <rect x="14" y="15" width="36" height="24" rx="9" fill="#07080f" />
      <polyline className="spark-line" points="17,32 23,29 28,31 34,24 40,26 47,19" fill="none" stroke="#2fdc8f" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" opacity=".55" />
      <rect className="eye" x="21" y="22" width="5" height="7" rx="2.5" fill="#f3efe6" />
      <rect className="eye" x="38" y="22" width="5" height="7" rx="2.5" fill="#f3efe6" />
      <rect className="mouth" x="28" y="32" width="8" height="2.6" rx="1.3" fill="url(#kb-k)" />
      <rect x="20" y="46" width="24" height="12" rx="6" fill="url(#kb-body)" />
      <circle cx="32" cy="52" r="2.6" fill="url(#kb-k)" />
      <rect className="arm arm-l" x="10" y="46" width="7" height="4" rx="2" fill="#a59cff" />
      <rect className="arm arm-r" x="47" y="46" width="7" height="4" rx="2" fill="#a59cff" />
    </svg>
  );
}
