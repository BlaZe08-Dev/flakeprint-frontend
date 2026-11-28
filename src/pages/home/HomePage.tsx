import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { STATE_SPECS, type ProjectSummary } from '../../data/flakeprintData';

interface GitRepoOption {
  fullName: string;
  defaultBranch: string;
  language: string;
  visibility: 'Public' | 'Private';
  suggestedSuite: string;
}

const CONNECTED_GIT_REPOS: GitRepoOption[] = [
  {
    fullName: 'abhirup-glich/flakeprint-frontend',
    defaultBranch: 'main',
    language: 'TypeScript',
    visibility: 'Public',
    suggestedSuite: 'ci.yml · vitest',
  },
  {
    fullName: 'abhirup-glich/payment-service',
    defaultBranch: 'main',
    language: 'TypeScript',
    visibility: 'Private',
    suggestedSuite: 'ci.yml · integration',
  },
  {
    fullName: 'abhirup-glich/auth-worker',
    defaultBranch: 'main',
    language: 'Go',
    visibility: 'Private',
    suggestedSuite: 'test.yml · unit',
  },
  {
    fullName: 'abhirup-glich/checkout-api',
    defaultBranch: 'develop',
    language: 'Java',
    visibility: 'Public',
    suggestedSuite: 'maven.yml · verify',
  },
  {
    fullName: 'abhirup-glich/e2e-runner',
    defaultBranch: 'main',
    language: 'TypeScript',
    visibility: 'Private',
    suggestedSuite: 'e2e.yml · playwright',
  },
];

interface HomePageProps {
  filteredProjects: ProjectSummary[];
  totalProjects: number;
  importOpen: boolean;
  onCloseImport: () => void;
  onImportProject: (name: string, suite: string, branch: string) => void;
  onOpenProject: (projectId: string) => void;
}

export function HomePage({
  filteredProjects,
  totalProjects,
  importOpen,
  onCloseImport,
  onImportProject,
  onOpenProject,
}: HomePageProps) {
  const [repoQuery, setRepoQuery] = useState('');
  const [selectedRepo, setSelectedRepo] = useState<string>(CONNECTED_GIT_REPOS[0].fullName);
  const [suiteName, setSuiteName] = useState(CONNECTED_GIT_REPOS[0].suggestedSuite);
  const [branchName, setBranchName] = useState('flakeprint-data');
  const [resultsGlob, setResultsGlob] = useState('**/junit*.xml');
  const [mode, setMode] = useState<'both' | 'record' | 'analyze'>('both');
  const [brokenMinRuns, setBrokenMinRuns] = useState('2');
  const [recoveryRuns, setRecoveryRuns] = useState('5');

  useEffect(() => {
    if (!importOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onCloseImport();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [importOpen, onCloseImport]);

  const matchingRepos = CONNECTED_GIT_REPOS.filter((r) =>
    r.fullName.toLowerCase().includes(repoQuery.trim().toLowerCase()),
  );

  function handleSelectRepo(repo: GitRepoOption) {
    setSelectedRepo(repo.fullName);
    setSuiteName(repo.suggestedSuite);
  }

  function handleImportSubmit(e: React.FormEvent) {
    e.preventDefault();
    const shortName = selectedRepo.split('/').pop() || selectedRepo;
    if (!shortName.trim()) return;
    onImportProject(shortName.trim(), `${suiteName.trim()} (${mode})`, branchName.trim());
  }

  return (
    <>
      {importOpen &&
        createPortal(
          <div
            className="live-logs-fs-overlay"
            role="dialog"
            aria-modal="true"
            aria-label="Import projects from Git"
            onClick={onCloseImport}
          >
            <div
              className="panel-white"
              style={{
                width: '100%',
                maxWidth: '720px',
                maxHeight: '88vh',
                overflowY: 'auto',
                border: '1.5px solid #141414',
                boxShadow: '0 28px 64px rgba(0,0,0,0.35)',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
                <div>
                  <h2 className="block-title" style={{ margin: 0 }}>
                    Import Project from Git
                  </h2>
                  <div style={{ fontSize: '12px', color: 'var(--ink-muted)', marginTop: '2px' }}>
                    Connected GitHub account: <code>@abhirup-glich</code>
                  </div>
                </div>
                <button type="button" className="tab-pill" onClick={onCloseImport}>
                  ✕ Close
                </button>
              </div>

              <form onSubmit={handleImportSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <div className="field-label" style={{ marginBottom: '6px' }}>
                    Select Repository ({matchingRepos.length})
                  </div>
                  <input
                    className="field-input"
                    style={{ width: '100%', marginBottom: '8px' }}
                    placeholder="Filter connected Git repositories..."
                    value={repoQuery}
                    onChange={(e) => setRepoQuery(e.target.value)}
                  />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '185px', overflowY: 'auto' }}>
                    {matchingRepos.map((repo) => {
                      const isSelected = selectedRepo === repo.fullName;
                      return (
                        <button
                          key={repo.fullName}
                          type="button"
                          onClick={() => handleSelectRepo(repo)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '10px',
                            padding: '10px 12px',
                            borderRadius: '12px',
                            border: isSelected ? '1.5px solid #141414' : '1px solid var(--border)',
                            background: isSelected ? 'var(--lime)' : 'var(--bg-stone)',
                            color: '#141414',
                            cursor: 'pointer',
                            textAlign: 'left',
                          }}
                        >
                          <div>
                            <div style={{ fontSize: '13px', fontWeight: 700 }}>{repo.fullName}</div>
                            <div style={{ fontSize: '11px', opacity: 0.75 }}>
                              {repo.language} · default: <code>{repo.defaultBranch}</code> · {repo.suggestedSuite}
                            </div>
                          </div>
                          <span
                            style={{
                              fontSize: '10.5px',
                              fontWeight: 700,
                              padding: '3px 8px',
                              borderRadius: '999px',
                              background: isSelected ? '#141414' : '#ffffff',
                              color: isSelected ? '#ccff00' : '#141414',
                            }}
                          >
                            {isSelected ? 'Selected' : repo.visibility}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
                  <div className="field-group" style={{ marginBottom: 0 }}>
                    <label className="field-label" htmlFor="imp-suite">
                      Workflow / Suite
                    </label>
                    <input
                      id="imp-suite"
                      className="field-input"
                      value={suiteName}
                      onChange={(e) => setSuiteName(e.target.value)}
                    />
                  </div>
                  <div className="field-group" style={{ marginBottom: 0 }}>
                    <label className="field-label" htmlFor="imp-branch">
                      Data Branch
                    </label>
                    <input
                      id="imp-branch"
                      className="field-input"
                      value={branchName}
                      onChange={(e) => setBranchName(e.target.value)}
                    />
                  </div>
                  <div className="field-group" style={{ marginBottom: 0 }}>
                    <label className="field-label" htmlFor="imp-results">
                      Results Glob
                    </label>
                    <input
                      id="imp-results"
                      className="field-input"
                      value={resultsGlob}
                      onChange={(e) => setResultsGlob(e.target.value)}
                    />
                  </div>
                  <div className="field-group" style={{ marginBottom: 0 }}>
                    <label className="field-label" htmlFor="imp-mode">
                      Mode
                    </label>
                    <select
                      id="imp-mode"
                      className="field-select"
                      value={mode}
                      onChange={(e) => setMode(e.target.value as 'both' | 'record' | 'analyze')}
                    >
                      <option value="both">both</option>
                      <option value="record">record</option>
                      <option value="analyze">analyze</option>
                    </select>
                  </div>
                  <div className="field-group" style={{ marginBottom: 0 }}>
                    <label className="field-label" htmlFor="imp-broken">
                      broken-min-runs
                    </label>
                    <input
                      id="imp-broken"
                      type="number"
                      min={1}
                      className="field-input"
                      value={brokenMinRuns}
                      onChange={(e) => setBrokenMinRuns(e.target.value)}
                    />
                  </div>
                  <div className="field-group" style={{ marginBottom: 0 }}>
                    <label className="field-label" htmlFor="imp-recovery">
                      recovery-runs
                    </label>
                    <input
                      id="imp-recovery"
                      type="number"
                      min={1}
                      className="field-input"
                      value={recoveryRuns}
                      onChange={(e) => setRecoveryRuns(e.target.value)}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', paddingTop: '6px' }}>
                  <button type="button" className="tab-pill" onClick={onCloseImport}>
                    Cancel
                  </button>
                  <button type="submit" className="tab-pill active" style={{ padding: '10px 20px' }}>
                    Import Repository
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body,
        )}

      <div className="greeting-row">
        <div>
          <h1 className="greeting-title">Projects Home</h1>
          <div className="greeting-sub">
            Select a project to inspect how Flakeprint classified its latest test runs
          </div>
        </div>
        <div className="quick-counters">
          <div className="counter-item">
            <span className="counter-arrow">↗</span>
            <span>
              Projects<span className="counter-sup">({totalProjects})</span>
            </span>
          </div>
          <div className="counter-item">
            <span className="counter-arrow">↗</span>
            <span>
              Shards<span className="counter-sup">(37)</span>
            </span>
          </div>
        </div>
      </div>

      <h2 className="block-title">
        Tested Projects<span className="block-sup">({filteredProjects.length})</span>
      </h2>
      <div className="projects-2col">
        {filteredProjects.map((proj) => (
          <button
            key={proj.id}
            type="button"
            className="project-card"
            onClick={() => onOpenProject(proj.id)}
          >
            <div className="project-card-head">
              <div>
                <div className="project-card-name">{proj.name}</div>
                <div className="project-card-suite">{proj.suite}</div>
              </div>
              <div className="card-big-num tabular">{proj.healthyRate}%</div>
            </div>
            <div className="project-metrics tabular">
              <span>Flaky: {proj.confirmedFlaky + proj.suspectedFlaky}</span>
              <span>Broken: {proj.broken}</span>
              <span>Shards: {proj.shards}</span>
              <span>Open Overview →</span>
            </div>
          </button>
        ))}
      </div>

      <h2 className="block-title">
        Latest Cross-Project Findings<span className="block-sup">(3)</span>
      </h2>
      <div className="work-list">
        {STATE_SPECS.slice(0, 3).map((spec) => (
          <div
            key={spec.id}
            role="button"
            tabIndex={0}
            className="work-row finding-card"
            onClick={() => onOpenProject('flakeprint')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') onOpenProject('flakeprint');
            }}
          >
            <div className="work-row-top">
              <div>
                <div className="work-path">
                  {spec.label} · <code>{spec.sampleTest.settingsKey}</code>
                </div>
                <div className="work-title">{spec.sampleTest.name}</div>
              </div>
              <span className="work-meta tabular">{spec.sampleTest.evidence.length} runs</span>
            </div>

            <div className="finding-expand">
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
          </div>
        ))}
      </div>
    </>
  );
}
