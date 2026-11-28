import { createPortal } from 'react-dom';

export function PageLoader({ visible }: { visible: boolean }) {
  if (!visible) return null;

  return createPortal(
    <div className="page-loader-overlay" role="status" aria-label="Loading page">
      <div className="fp-loader" aria-hidden="true">
        <svg width="88" height="88" viewBox="0 0 88 88" fill="none">
          {/* Outer rotating matte-black ring */}
          <circle
            cx="44"
            cy="44"
            r="40"
            stroke="#141414"
            strokeWidth="3.5"
            strokeDasharray="165 86"
            strokeLinecap="round"
            className="fp-ring-spin"
          />
          {/* Inner dark backdrop */}
          <circle cx="44" cy="44" r="33" fill="#141414" />

          {/* Fingerprint ridge 1 (outermost) — Acid Lime */}
          <path
            d="M22 48 C22 33, 31 23, 44 23 C57 23, 66 33, 66 48 C66 54, 64 59, 61 63"
            stroke="#CCFF00"
            strokeWidth="3"
            strokeLinecap="round"
            className="fp-ridge ridge-1"
          />
          {/* Fingerprint ridge 2 — Crimson Rose */}
          <path
            d="M28 53 C28 38, 34 29, 44 29 C54 29, 60 38, 60 51 C60 57, 58 62, 54 66"
            stroke="#E11D48"
            strokeWidth="3"
            strokeLinecap="round"
            className="fp-ridge ridge-2"
          />
          {/* Fingerprint ridge 3 — White / Off-white */}
          <path
            d="M34 57 C34 43, 38 35, 44 35 C50 35, 54 43, 54 54 C54 60, 51 64, 47 67"
            stroke="#FFFFFF"
            strokeWidth="3"
            strokeLinecap="round"
            className="fp-ridge ridge-3"
          />
          {/* Fingerprint core ridge — Acid Lime */}
          <path
            d="M40 60 C40 48, 41.5 41, 44 41 C46.5 41, 48 47, 48 56 C48 61, 45 64, 42 66"
            stroke="#CCFF00"
            strokeWidth="3"
            strokeLinecap="round"
            className="fp-ridge ridge-4"
          />
        </svg>
      </div>
      <span className="page-loader-text">Loading Flakeprint…</span>
    </div>,
    document.body,
  );
}
