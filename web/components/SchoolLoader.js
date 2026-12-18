// A schoolhouse: the windows light up one by one and the flag climbs the pole, on a loop.
export default function SchoolLoader() {
  return (
    <svg className="sl" viewBox="0 0 120 104" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M60 24V4" />
      <path className="flag" d="M60 5h16l-4 5 4 5H60z" fill="var(--accent)" stroke="none" />
      <path d="M10 54 60 24l50 30z" fill="#fff" />
      <rect x="18" y="54" width="84" height="40" fill="#fff" />
      <rect className="win" style={{ animationDelay: "0s" }} x="27" y="63" width="14" height="12" rx="2" />
      <rect className="win" style={{ animationDelay: ".4s" }} x="79" y="63" width="14" height="12" rx="2" />
      <rect className="win" style={{ animationDelay: ".8s" }} x="27" y="79" width="14" height="9" rx="2" />
      <rect className="win" style={{ animationDelay: "1.2s" }} x="79" y="79" width="14" height="9" rx="2" />
      <path d="M52 94V78a8 8 0 0 1 16 0v16" fill="var(--accent-soft)" />
      <path d="M4 94h112" />
    </svg>
  );
}
