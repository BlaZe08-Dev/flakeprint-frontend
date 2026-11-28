import { useState } from 'react';
import { STATE_SPECS, type ProjectSummary } from '../../data/flakeprintData';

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
  const [repoName, setRepoName] = useState('');
  const [suiteName, setSuiteName] = useState('ci.yml · unit');
  const [branchName, setBranchName] = useState('flakeprint-data');

  function handleImportSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = repoName.trim();
    if (!trimmed) return;
    onImportProject(trimmed, suiteName.trim(), branchName.trim());
    setRepoName('');
  }

  return (
    <>
      {importOpen && (
        <section className="panel-white" style={{ marginBottom: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <h2 className="block-title" style={{ margin: 0 }}>
              Import Project
            </h2>
            <button type="button" className="tab-pill" onClick={onCloseImport}>
              Cancel
            </button>
          </div>
          <form onSubmit={handleImportSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', alignItems: 'end' }}>
            <div className="field-group" style={{ marginBottom: 0 }}>
              <label className="field-label" htmlFor="imp-repo">
                Repository / Project Name
              </label>
              <input
                id="imp-repo"
                className="field-input"
                placeholder="e.g. my-org/web-app"
                value={repoName}
                onChange={(e) => setRepoName(e.target.value)}
                required
              />
            </div>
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
            <button type="submit" className="tab-pill active" style={{ height: '38px', justifyContent: 'center' }}>
              Import Project
            </button>
          </form>
        </section>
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
            className={`project-card ${proj.accent}`}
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
            className="work-row"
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
              <span className="work-meta">View →</span>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
