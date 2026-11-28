import { useState } from 'react';
import { createPortal } from 'react-dom';
import flakeprintLogo from '../../assets/flakeprint-logo.png';
import { PipelineScrollytelling } from '../../components/PipelineScrollytelling';

interface LandingPageProps {
  onGoHome: () => void;
  onGoInputs: () => void;
}

export function LandingPage({ onGoHome, onGoInputs }: LandingPageProps) {
  const [authOpen, setAuthOpen] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  function openSignIn() {
    setAuthError('');
    setAuthOpen(true);
  }

  function handleSignIn(e: React.FormEvent) {
    e.preventDefault();
    if (username.trim() === 'aaa' && password === 'sss') {
      setAuthError('');
      setAuthOpen(false);
      onGoHome();
      return;
    }
    setAuthError('Invalid GitHub username or password.');
  }

  return (
    <div className="landing-shell">
      <header className="landing-nav">
        <div className="brand-row" style={{ marginBottom: 0, padding: 0 }}>
          <img
            src={flakeprintLogo}
            alt="Flakeprint logo"
            style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }}
          />
          <span className="brand-name">Flakeprint</span>
        </div>

        <div className="landing-nav-links">
          <button type="button" className="tab-pill active" onClick={openSignIn}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
            </svg>
            <span>Sign in with GitHub</span>
          </button>
        </div>
      </header>

      <div className="landing-container">
        <section className="landing-hero-card">
          <div className="landing-hero-copy">
            <span className="landing-eyebrow">
              <span className="landing-eyebrow-dot" />
              FLAKEPRINT / ZERO-INFRA CI DETECTION
            </span>
            <h1 className="landing-h1">
              Zero-infrastructure flaky test detection.
              <br />
              <em>Catch the flip before it wastes CI.</em>
            </h1>
            <p className="landing-lead">
              Flakeprint runs after your tests, compares executions on the same commit with identical settings, and stores gzip NDJSON shards on your <code>flakeprint-data</code> branch — no external database required.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              <button
                type="button"
                className="tab-pill"
                style={{ background: 'var(--lime)', color: 'var(--ink)', padding: '12px 22px', fontWeight: 700 }}
                onClick={openSignIn}
              >
                Explore Tested Projects →
              </button>
              <button
                type="button"
                className="tab-pill"
                style={{ border: '1.5px solid rgba(255,255,255,0.24)', color: '#ffffff', padding: '12px 20px' }}
                onClick={onGoInputs}
              >
                View Action Inputs
              </button>
            </div>
            <div className="landing-hero-note">
              <span className="landing-pulse" />
              <span>Deterministic rules decide · 223 passing checks · 10+ report formats (v0.3.0)</span>
            </div>
          </div>

          <div className="landing-hero-art" aria-hidden="true">
            <div className="landing-orbit one" />
            <div className="landing-orbit two" />
            <img
              src={flakeprintLogo}
              alt="Flakeprint"
              style={{
                width: '184px',
                height: '184px',
                borderRadius: '50%',
                objectFit: 'cover',
                position: 'relative',
                zIndex: 2,
                boxShadow: '0 16px 36px rgba(0, 0, 0, 0.35)',
              }}
            />
            <span className="landing-art-label">
              SAME-COMMIT
              <br />
              DETECTION / V0.3
            </span>
          </div>
        </section>

        <PipelineScrollytelling
          onSkip={() => {
            document.getElementById('landing-capabilities')?.scrollIntoView({ behavior: 'smooth' });
          }}
        />

        <section id="landing-capabilities" className="shuffle-grid" aria-label="Flakeprint capabilities">
          <div className="shuffle-wrap">
            <div className="shuffle-back one" />
            <div className="shuffle-back two" />
            <article className="shuffle-card">
              <span className="landing-card-tag">M1–M2 · Core &amp; Action</span>
              <h2 className="landing-card-title">Same-Commit + Same-Settings Matching</h2>
              <p className="landing-card-body">
                Isolates workflow, job, matrix leg, OS, and architecture via <code>settingsKey</code>. Redacts secrets and truncates error text before appending idempotent shards.
              </p>
            </article>
          </div>

          <div className="shuffle-wrap">
            <div className="shuffle-back one" />
            <div className="shuffle-back two" />
            <article className="shuffle-card">
              <span className="landing-card-tag">M6–M8 · PR &amp; Analytics</span>
              <h2 className="landing-card-title">Beta-Binomial Flake Score &amp; Snapshots</h2>
              <p className="landing-card-body">
                Tracks 7/30/90-day failure rates, change-point detection, impact ranking, sticky PR comments, commit status policies, and monthly shard compaction.
              </p>
            </article>
          </div>

          <div className="shuffle-wrap">
            <div className="shuffle-back one" />
            <div className="shuffle-back two" />
            <article className="shuffle-card">
              <span className="landing-card-tag">M10–M12 · Governance &amp; Retry</span>
              <h2 className="landing-card-title">Quarantine, CODEOWNERS &amp; Smart Retry</h2>
              <p className="landing-card-body">
                Enforces <code>.flakeprint/quarantine.yml</code> with expiry &amp; fingerprint guards, routes issues to CODEOWNERS, and runs <code>flakeprint retry</code> without hiding original failures.
              </p>
            </article>
          </div>

          <div className="shuffle-wrap">
            <div className="shuffle-back one" />
            <div className="shuffle-back two" />
            <article className="shuffle-card">
              <span className="landing-card-tag">M13–M15 · CLI &amp; Stress Testing</span>
              <h2 className="landing-card-title">Evidence Capsules &amp; Docker Stress</h2>
              <p className="landing-card-body">
                Ships <code>flakeprint</code> CLI (<code>record</code>, <code>analyze</code>, <code>quarantine</code>, <code>stress</code>, <code>doctor</code>) plus reusable Docker matrix stress workflows.
              </p>
            </article>
          </div>
        </section>
      </div>

      {authOpen &&
        createPortal(
          <div
            className="live-logs-fs-overlay"
            role="dialog"
            aria-modal="true"
            aria-label="Sign in with GitHub"
            onClick={() => setAuthOpen(false)}
          >
            <div
              className="panel-white"
              style={{ width: '100%', maxWidth: '400px', border: '1.5px solid #141414', boxShadow: '0 24px 60px rgba(0,0,0,0.35)' }}
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <svg width="22" height="22" viewBox="0 0 16 16" fill="#141414" aria-hidden="true">
                    <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
                  </svg>
                  <h2 className="block-title" style={{ margin: 0 }}>
                    Sign in with GitHub
                  </h2>
                </div>
                <button type="button" className="tab-pill" onClick={() => setAuthOpen(false)}>
                  ✕
                </button>
              </div>

              <form onSubmit={handleSignIn}>
                <div className="field-group">
                  <label className="field-label" htmlFor="gh-user">
                    Username
                  </label>
                  <input
                    id="gh-user"
                    className="field-input"
                    placeholder="Enter username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    autoFocus
                    required
                  />
                </div>
                <div className="field-group">
                  <label className="field-label" htmlFor="gh-pass">
                    Password
                  </label>
                  <input
                    id="gh-pass"
                    type="password"
                    className="field-input"
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
                {authError && (
                  <div style={{ fontSize: '12px', fontWeight: 600, color: '#e11d48', marginBottom: '12px' }}>
                    {authError}
                  </div>
                )}
                <button
                  type="submit"
                  className="tab-pill active"
                  style={{ width: '100%', justifyContent: 'center', padding: '10px 16px' }}
                >
                  Sign in &amp; Open Dashboard
                </button>
              </form>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
