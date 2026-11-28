import flakeprintLogo from '../../assets/flakeprint-logo.png';
import { PipelineScrollytelling } from '../../components/PipelineScrollytelling';

interface LandingPageProps {
  onGoHome: () => void;
  onGoInputs: () => void;
}

export function LandingPage({ onGoHome, onGoInputs }: LandingPageProps) {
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
          <button type="button" className="tab-pill" onClick={onGoHome}>
            Projects Home
          </button>
          <button type="button" className="tab-pill active" onClick={onGoHome}>
            Open Dashboard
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
                onClick={onGoHome}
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
    </div>
  );
}
