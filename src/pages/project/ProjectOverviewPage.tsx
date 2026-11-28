import { STATE_SPECS, type FlakeState, type ProjectSummary, type StateRuleSpec } from '../../data/flakeprintData';

interface ProjectOverviewPageProps {
  activeProject: ProjectSummary;
  filter: 'all' | FlakeState;
  setFilter: (f: 'all' | FlakeState) => void;
  expandedId: FlakeState | null;
  setExpandedId: (id: FlakeState | null) => void;
  filteredFindings: StateRuleSpec[];
  onBackToHome: () => void;
}

export function ProjectOverviewPage({
  activeProject,
  filter,
  setFilter,
  expandedId,
  setExpandedId,
  filteredFindings,
  onBackToHome,
}: ProjectOverviewPageProps) {
  return (
    <>
      <div style={{ marginBottom: '12px' }}>
        <button
          type="button"
          className="tab-pill"
          style={{ background: 'var(--bg-white)', border: '1px solid var(--border)', color: 'var(--ink)' }}
          onClick={onBackToHome}
        >
          ← Back to Projects
        </button>
      </div>

      <div className="greeting-row">
        <div>
          <h1 className="greeting-title">{activeProject.name} Overview</h1>
          <div className="greeting-sub">
            {activeProject.suite} · Branch: <code>{activeProject.branch}</code>
          </div>
        </div>

        <div className="quick-counters">
          <div className="counter-item">
            <span className="counter-arrow">↗</span>
            <span>
              Shards<span className="counter-sup">({activeProject.shards})</span>
            </span>
          </div>
          <div className="counter-item">
            <span className="counter-arrow">↗</span>
            <span>
              Tests<span className="counter-sup">(47)</span>
            </span>
          </div>
        </div>
      </div>

      <h2 className="block-title">
        Same-Commit Flakes<span className="block-sup">(2)</span>
      </h2>
      <div className="cards-3">
        <button
          type="button"
          className={`metric-card flake-dark-card${expandedId === 'confirmed-flaky' ? ' selected' : ''}`}
          onClick={() => setExpandedId('confirmed-flaky')}
        >
          <div className="card-kicker">Confirmed flaky · Sample run</div>
          <div className="card-main-row">
            <div className="card-name">checkout.test.ts</div>
            <div className="card-big-num tabular">50%</div>
          </div>
          <div className="card-foot-pill tabular">FAIL #1 → PASS #2</div>
        </button>

        <button
          type="button"
          className={`metric-card flake-dark-card${expandedId === 'suspected-flaky' ? ' selected' : ''}`}
          onClick={() => setExpandedId('suspected-flaky')}
        >
          <div className="card-kicker">Suspected flaky · Surefire</div>
          <div className="card-main-row">
            <div className="card-name">SessionStoreTest</div>
            <div className="card-big-num tabular">1×</div>
          </div>
          <div className="card-foot-pill tabular">Intra-run retry</div>
        </button>

        <div className="metric-card flake-dark-card" style={{ cursor: 'default' }}>
          <div className="card-kicker">Retry overhead · Current commit</div>
          <div className="card-main-row">
            <div className="card-name">CI time wasted</div>
            <div className="card-big-num tabular">3m 40s</div>
          </div>
          <div className="card-foot-pill tabular">Across 2 shards</div>
        </div>
      </div>

      <h2 className="block-title">
        Tracked States<span className="block-sup">(3)</span>
      </h2>
      <div className="cards-3">
        <button
          type="button"
          className={`metric-card tracked-crimson-card${expandedId === 'new-failure' ? ' selected' : ''}`}
          onClick={() => setExpandedId('new-failure')}
        >
          <div className="card-kicker">New failure</div>
          <div className="card-main-row">
            <div className="card-name">parser.test.ts</div>
            <div className="card-big-num tabular">1×</div>
          </div>
          <div className="card-foot-pill tabular">Needs re-run</div>
        </button>

        <button
          type="button"
          className={`metric-card tracked-crimson-card${expandedId === 'broken' ? ' selected' : ''}`}
          onClick={() => setExpandedId('broken')}
        >
          <div className="card-kicker">Broken</div>
          <div className="card-main-row">
            <div className="card-name">auth.test.ts</div>
            <div className="card-big-num tabular">3×</div>
          </div>
          <div className="card-foot-pill tabular">broken-min-runs: 2</div>
        </button>

        <button
          type="button"
          className={`metric-card tracked-crimson-card${expandedId === 'recovering' ? ' selected' : ''}`}
          onClick={() => setExpandedId('recovering')}
        >
          <div className="card-kicker">Recovering</div>
          <div className="card-main-row">
            <div className="card-name">shard.test.ts</div>
            <div className="card-big-num tabular">2/5</div>
          </div>
          <div className="card-foot-pill tabular">recovery-runs: 5</div>
        </button>
      </div>

      <div className="work-head">
        <h2 className="block-title" style={{ margin: 0 }}>
          Commit Findings<span className="block-sup">({filteredFindings.length})</span>
        </h2>
        <div className="tab-pills">
          <button
            type="button"
            className={`tab-pill${filter === 'all' ? ' active' : ''}`}
            onClick={() => setFilter('all')}
          >
            <span>All</span>
            <span className="count-badge tabular">{STATE_SPECS.length}</span>
          </button>
          {STATE_SPECS.map((s) => (
            <button
              key={s.id}
              type="button"
              className={`tab-pill${filter === s.id ? ' active' : ''}`}
              onClick={() => setFilter(s.id)}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="work-list">
        {filteredFindings.map((spec) => {
          const isOpen = expandedId === spec.id;
          return (
            <div
              key={spec.id}
              role="button"
              tabIndex={0}
              className={`work-row${isOpen ? ' open' : ''}`}
              onClick={() => setExpandedId(isOpen ? null : spec.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  setExpandedId(isOpen ? null : spec.id);
                }
              }}
            >
              <div className="work-row-top">
                <div>
                  <div className="work-path">
                    {spec.label} · <code>{spec.sampleTest.settingsKey}</code>
                  </div>
                  <div className="work-title">{spec.sampleTest.name}</div>
                </div>
                <span className="work-meta tabular">
                  {spec.sampleTest.evidence.length} runs
                </span>
                <span className="work-meta">
                  <code>{spec.sampleTest.evidence[0]?.sha}</code>
                </span>
              </div>

              {isOpen && (
                <div className="evidence-expand">
                  <div style={{ fontSize: '12.5px', color: 'var(--ink-muted)' }}>
                    {spec.sampleTest.explanation}
                  </div>
                  <table className="ev-table">
                    <thead>
                      <tr>
                        <th>Outcome</th>
                        <th>Run / Attempt</th>
                        <th>Relation</th>
                        <th>Commit</th>
                        <th>Fingerprint</th>
                      </tr>
                    </thead>
                    <tbody>
                      {spec.sampleTest.evidence.map((ev, i) => (
                        <tr key={`${ev.runId}-${ev.runAttempt}-${i}`}>
                          <td>
                            <strong>{ev.outcome}</strong>
                          </td>
                          <td className="tabular">
                            run {ev.runId} #{ev.runAttempt}
                          </td>
                          <td>{ev.relation}</td>
                          <td>
                            <code>{ev.sha}</code>
                          </td>
                          <td>
                            <code>{ev.fingerprint}</code>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}
