import type { ProjectSummary } from '../../data/flakeprintData';

const ATTEMPT_DAYS = [
  { label: 'Run', num: '#1', tip: 'checkout.test.ts failed (fp_9a4c2e1b)', h1: 54, h2: 32, c1: '#161a1d', c2: '#d6335c', pct: 63 },
  { label: 'Run', num: '#2', tip: 'checkout.test.ts passed on retry -> Flaky', h1: 38, h2: 68, c1: '#d6335c', c2: '#161a1d', pct: 64 },
  { label: 'Run', num: '#3', tip: 'FAIL -> PASS · checkout.test.ts', h1: 72, h2: 36, c1: 'striped', c2: '#161a1d', pct: 67 },
  { label: 'Run', num: '#4', tip: 'SessionStoreTest intra-run retry', h1: 48, h2: 44, c1: '#ccff00', c2: '#d6335c', pct: 52 },
  { label: 'Run', num: '#5', tip: 'auth.test.ts 3rd consecutive failure', h1: 60, h2: 28, c1: '#d6335c', c2: '#161a1d', pct: 32 },
];

interface ProjectRightRailProps {
  activeProject: ProjectSummary;
  activeDayIdx: number;
  setActiveDayIdx: (idx: number) => void;
}

export function ProjectRightRail({
  activeProject,
  activeDayIdx,
  setActiveDayIdx,
}: ProjectRightRailProps) {
  return (
    <>
      <div className="stat-card lime" tabIndex={0}>
        <div className="stat-card-top">
          <div className="stat-left">
            <svg width="46" height="30" viewBox="0 0 46 30" fill="none" aria-hidden="true">
              <path
                d="M2 22L9 8L17 20L25 10L33 24L43 6"
                stroke="#161a1d"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <div>
              <div className="stat-label">Healthy rate</div>
              <div className="stat-sub tabular">89% (42/47)</div>
            </div>
          </div>
          <span className="stat-delta tabular">+3%</span>
        </div>
        <div className="stat-expand">
          <div className="stat-big-value tabular">89.4%</div>
          <div className="stat-detail-note">42 healthy tests · 5 flagged on commit</div>
        </div>
      </div>

      <div className="stat-card pink" tabIndex={0}>
        <div className="stat-card-top">
          <div className="stat-left">
            <svg width="46" height="46" viewBox="0 0 46 46" fill="none" aria-hidden="true">
              <circle cx="23" cy="23" r="17" stroke="rgba(255,255,255,0.16)" strokeWidth="6" strokeDasharray="3 3" />
              <circle cx="23" cy="23" r="17" stroke="#ffffff" strokeWidth="6" strokeDasharray="44 64" strokeLinecap="butt" />
            </svg>
            <div>
              <div className="stat-label">Recovery streak</div>
              <div className="stat-sub tabular">40% (2/5 runs)</div>
            </div>
          </div>
          <span className="stat-delta tabular">+7%</span>
        </div>
        <div className="stat-expand">
          <div className="stat-big-value tabular">2 / 5 runs</div>
          <div className="stat-detail-note">3 more consecutive passes needed for healthy</div>
        </div>
      </div>

      <div className="activity-box" tabIndex={0}>
        <div className="activity-head">
          <span style={{ fontSize: '16px', fontWeight: 600 }}>Attempt activity</span>
          <span className="activity-pct-badge tabular">{ATTEMPT_DAYS[activeDayIdx].pct}% pass</span>
        </div>

        <div className="days-row">
          {ATTEMPT_DAYS.map((d, idx) => (
            <button
              key={d.num}
              type="button"
              className={`day-btn${activeDayIdx === idx ? ' active' : ''}`}
              onClick={() => setActiveDayIdx(idx)}
            >
              <div className="day-k">{d.label}</div>
              <div className="day-v tabular">{d.num}</div>
            </button>
          ))}
        </div>

        <div className="bars-stage">
          <div className="bars-cols">
            {ATTEMPT_DAYS.map((d, idx) => (
              <div key={d.num} className="bar-col">
                <span className="bar-pct tabular">{d.pct}%</span>
                <div
                  className={`bar-seg${d.c1 === 'striped' ? ' bar-striped' : ''}`}
                  style={{
                    height: `${d.h1}px`,
                    background: d.c1 === 'striped' ? undefined : d.c1,
                    opacity: activeDayIdx === idx ? 1 : 0.72,
                  }}
                />
                <div
                  className="bar-seg"
                  style={{
                    height: `${d.h2}px`,
                    background: d.c2,
                    opacity: activeDayIdx === idx ? 1 : 0.72,
                  }}
                />
              </div>
            ))}
          </div>
          <div className="chart-tooltip">{ATTEMPT_DAYS[activeDayIdx].tip}</div>
        </div>

        <div className="stat-expand">
          <div className="stat-big-value tabular">{ATTEMPT_DAYS[activeDayIdx].pct}%</div>
          <div className="stat-detail-note">
            Run {ATTEMPT_DAYS[activeDayIdx].num} · {ATTEMPT_DAYS[activeDayIdx].pct}% pass / {100 - ATTEMPT_DAYS[activeDayIdx].pct}% fail
          </div>
        </div>
      </div>

      <div style={{ marginTop: 'auto', paddingTop: '8px' }}>
        <div style={{ fontSize: '13px', fontWeight: 600 }}>Attempts compared:</div>
        <div className="tabular" style={{ fontSize: '13px', color: 'var(--ink-muted)' }}>
          {activeProject.shards} shards on {activeProject.branch}
        </div>
      </div>
    </>
  );
}
