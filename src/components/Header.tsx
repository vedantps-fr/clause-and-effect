import { LockKeyhole } from "lucide-react";

export function BrandMark({ size = 40 }: { size?: number }) {
  return (
    <svg
      className="brand-mark"
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="12" fill="#17233B" />
      <path
        d="M26.8 25.6c0-2.3-1.5-4-4.3-5.7-2.8-1.7-4.3-3.3-4.3-5.1 0-1.7 1.2-2.9 3.1-2.9 2.2 0 3.9 1.3 4.7 3.1l2.4-1.5c-1.1-2.6-3.7-4.3-7.1-4.3-3.8 0-6.6 2.3-6.6 5.7 0 2.6 1.6 4.5 4.8 6.3 2.6 1.5 3.8 2.8 3.8 4.5 0 1.9-1.4 3.1-3.6 3.1-2.5 0-4.5-1.4-5.3-3.6l-2.5 1.4c1.2 3 4.2 5 8 5 4 0 6.9-2.4 6.9-5.9Z"
        fill="#FFF8EA"
      />
      <circle cx="31" cy="29" r="3" fill="#E45B3E" />
    </svg>
  );
}

function Header() {
  return (
    <header className="topbar">
      <div className="topbar__inner">
        <div className="brand">
          <BrandMark />
          <span className="brand__text">
            <strong>Clause &amp; Effect</strong>
            <small>Know what you&apos;re signing.</small>
          </span>
        </div>
        <div
          className="local-pill"
          title="Your lease is read in this browser. Nothing is uploaded or stored."
          aria-label="On this device. Your lease is read in this browser."
        >
          <LockKeyhole size={14} strokeWidth={2.2} aria-hidden="true" />
          <span>On this device</span>
        </div>
      </div>
    </header>
  );
}

export default Header;
