import { ImportProjectModal } from '../../components/import/ImportProjectModal';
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
  return (
    <>
      <ImportProjectModal
        open={importOpen}
        onClose={onCloseImport}
        onImportProject={onImportProject}
      />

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
