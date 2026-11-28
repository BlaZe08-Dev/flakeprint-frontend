import type { ProjectSummary } from '../../data/flakeprintData';

interface QuickstartYamlPageProps {
  activeProject: ProjectSummary;
  resultsGlob: string;
  setResultsGlob: (v: string) => void;
  mode: 'both' | 'record' | 'analyze';
  setMode: (m: 'both' | 'record' | 'analyze') => void;
  dataBranch: string;
  setDataBranch: (v: string) => void;
  yamlSnippet: string;
  copied: boolean;
  onCopy: () => void;
}

export function QuickstartYamlPage({
  activeProject,
  resultsGlob,
  setResultsGlob,
  mode,
  setMode,
  dataBranch,
  setDataBranch,
  yamlSnippet,
  copied,
  onCopy,
}: QuickstartYamlPageProps) {
  return (
    <section className="panel-white">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
        <h2 className="block-title" style={{ margin: 0 }}>
          Add Flakeprint to GitHub Actions — {activeProject.name}
        </h2>
        <button type="button" className="tab-pill active" onClick={onCopy}>
          {copied ? 'Copied YAML' : 'Copy YAML'}
        </button>
      </div>
      <div className="yaml-grid">
        <div>
          <div className="field-group">
            <label className="field-label" htmlFor="pr-results">
              JUnit XML glob (results)
            </label>
            <input
              id="pr-results"
              className="field-input"
              value={resultsGlob}
              onChange={(e) => setResultsGlob(e.target.value)}
            />
          </div>
          <div className="field-group">
            <label className="field-label" htmlFor="pr-mode">
              Mode
            </label>
            <select
              id="pr-mode"
              className="field-select"
              value={mode}
              onChange={(e) => setMode(e.target.value as 'both' | 'record' | 'analyze')}
            >
              <option value="both">both</option>
              <option value="record">record</option>
              <option value="analyze">analyze</option>
            </select>
          </div>
          <div className="field-group">
            <label className="field-label" htmlFor="pr-branch">
              Data branch
            </label>
            <input
              id="pr-branch"
              className="field-input"
              value={dataBranch}
              onChange={(e) => setDataBranch(e.target.value)}
            />
          </div>
        </div>
        <pre className="yaml-pre">
          <code>{yamlSnippet}</code>
        </pre>
      </div>
    </section>
  );
}
