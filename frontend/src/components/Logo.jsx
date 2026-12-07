// RightsGuard mark: a shield (protection) holding a document page with one highlighted clause.
export function LogoMark({ size = 32 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="RightsGuard logo">
      <path d="M32 4 54 12v18c0 14-10 24-22 30C20 54 10 44 10 30V12Z" fill="var(--logo-shield)" />
      <path d="M22 17h13l8 8v20H22Z" fill="#fff" />
      <path d="M35 17v8h8" fill="#C9D7EA" />
      <path d="M26 30h12M26 34.5h9" stroke="#9FB4D0" strokeWidth="2" strokeLinecap="round" fill="none" />
      <rect x="25" y="38" width="15" height="4.6" rx="1.2" fill="#F2B84B" />
    </svg>
  );
}

export default function Logo() {
  return (
    <span className="logo">
      <LogoMark size={34} />
      <span className="wordmark">RightsGuard</span>
    </span>
  );
}
