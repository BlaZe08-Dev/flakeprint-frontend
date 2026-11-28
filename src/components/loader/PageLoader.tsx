import { createPortal } from 'react-dom';

export function PageLoader({ visible }: { visible: boolean }) {
  if (!visible) return null;

  return createPortal(
    <div className="page-loader-overlay" role="status" aria-label="Loading page">
      <div className="tri-spinner" aria-hidden="true">
        <span className="tri-ring black" />
        <span className="tri-ring rose" />
        <span className="tri-ring lime" />
      </div>
      <span className="page-loader-text">Loading Flakeprint…</span>
    </div>,
    document.body,
  );
}
